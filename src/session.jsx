import { useCallback, useEffect, useMemo, useState } from 'react';
import { api, clearSession, hasSession, sessionEmail, setSessionExpiredHandler } from './api.js';
import { AppContext } from './hooks.js';
import { byTime } from './data.js';

const NO_ACCOUNT_DATA = { profile: null, users: [], friends: [], matches: [], playedIn: [], reservations: [] };

const toProfile = (me) => ({
  id: me.id,
  firstName: me.firstName || "",
  lastName: me.lastName || "",
  nickname: me.nickname || me.nick || "",
  bio: me.bio || "",
  rank: me.rank || "",
  email: me.email || sessionEmail(),
  photo: me.avatarUrl || null,
});

const loadPublic = async () => {
  const [venues, ranks] = await Promise.all([api.venues(), api.ranks()]);
  return { venues, ranks };
};

const loadBookings = async (myId) => {
  const [matches, playedIn, reservations] = await Promise.all([
    api.matches(), api.matchesWith(myId), api.reservations(),
  ]);
  return { matches, playedIn, reservations };
};

export const AppProvider = ({ children }) => {
  // loading | failed | signedOut | onboarding | ready
  const [status, setStatus] = useState("loading");
  const [data, setData] = useState({ venues: [], ranks: [], ...NO_ACCOUNT_DATA });
  const [notice, setNotice] = useState("");

  const merge = useCallback((part) => setData(d => ({ ...d, ...part })), []);

  const loadAccount = useCallback(async () => {
    const [me, common] = await Promise.all([api.me(), loadPublic()]);
    merge(common);
    if (!me) return setStatus("onboarding");
    const [users, friends, bookings] = await Promise.all([api.users(), api.friends(), loadBookings(me.id)]);
    merge({ profile: toProfile(me), users, friends: friends.map(f => f.id), ...bookings });
    setStatus("ready");
  }, [merge]);

  const load = useCallback(async () => {
    if (!hasSession()) {
      setStatus("signedOut");
      // Only fills in the figures on the sign-in page, so it can arrive late or not at all.
      loadPublic().then(merge, () => {});
      return;
    }
    setStatus("loading");
    try {
      await loadAccount();
    } catch (err) {
      if (err.status !== 401) setStatus("failed");
    }
  }, [loadAccount, merge]);

  useEffect(() => {
    setSessionExpiredHandler(() => {
      merge(NO_ACCOUNT_DATA);
      setStatus("signedOut");
      setNotice("Your session has ended. Please sign in again.");
    });
    load();
  }, [load, merge]);

  useEffect(() => {
    if (!notice) return undefined;
    const timer = setTimeout(() => setNotice(""), 5000);
    return () => clearTimeout(timer);
  }, [notice]);

  const myId = data.profile?.id;

  const actions = useMemo(() => {
    const refreshBookings = async () => merge(await loadBookings(myId));

    const saveProfile = async ({ photoFile, photo, ...fields }) => {
      const patch = { ...fields };
      if (photoFile) patch.avatarS3Key = await api.uploadPhoto(photoFile);
      else if (!photo) patch.avatarS3Key = null;
      const profile = toProfile(await api.updateMe(patch));
      merge({ profile });
      return profile;
    };

    return {
      load,
      setNotice,
      refreshBookings,
      saveProfile,
      signUp: async (email, password) => {
        await api.signUp(email, password);
        await loadAccount();
      },
      signIn: async (email, password, remember) => {
        await api.signIn(email, password, remember);
        await loadAccount();
      },
      finishOnboarding: async (draft) => {
        await saveProfile({ ...draft, email: sessionEmail() });
        await loadAccount();
      },
      signOut: () => {
        clearSession();
        merge(NO_ACCOUNT_DATA);
        setStatus("signedOut");
      },
      setFriend: async (userId, isFriend) => {
        await (isFriend ? api.addFriend(userId) : api.removeFriend(userId));
        setData(d => ({
          ...d,
          friends: isFriend ? [...new Set([...d.friends, userId])] : d.friends.filter(f => f !== userId),
        }));
      },
      reserve: async (reservation) => {
        const created = await api.reserve(reservation);
        await refreshBookings().catch(() => {});
        return created;
      },
      invite: async (reservationId, userIds) => { await api.invite(reservationId, userIds); await refreshBookings(); },
      cancelReservation: async (reservationId) => { await api.cancelReservation(reservationId); await refreshBookings(); },
      joinMatch: async (matchId) => { await api.joinMatch(matchId); await refreshBookings(); },
      leaveReservation: async (reservationId) => { await api.leaveReservation(reservationId); await refreshBookings(); },
      leaveMatch: async (matchId) => { await api.leaveMatch(matchId); await refreshBookings(); },
    };
  }, [load, loadAccount, merge, myId]);

  const value = useMemo(() => {
    const { venues, profile, users, playedIn, reservations } = data;
    const people = new Map(users.map(u => [u.id, u]));
    if (profile) {
      people.set(myId, {
        id: myId, name: `${profile.firstName} ${profile.lastName}`.trim(), nick: profile.nickname,
        rank: profile.rank, avatarUrl: profile.photo,
      });
    }
    // A public booking also exists as a match, which has the current player list.
    const mine = new Map(reservations.map(r => [r.id, r]));
    playedIn.forEach(m => mine.set(m.id, { visibility: "public", ...mine.get(m.id), ...m }));
    return {
      ...data,
      ...actions,
      status,
      notice,
      myId,
      venueById: (id) => venues.find(v => v.id === id),
      playerById: (id) => people.get(id) || { id, name: "Unknown player", nick: "unknown", rank: "" },
      // Everything the player booked, joined or was invited to, earliest first.
      myMatches: [...mine.values()]
        .map(m => ({ ...m, kind: m.host === myId ? "Hosted" : m.visibility === "private" ? "Invited" : "Joined" }))
        .sort(byTime),
    };
  }, [data, actions, status, notice, myId]);

  return <AppContext.Provider value={value}>{children}</AppContext.Provider>;
};
