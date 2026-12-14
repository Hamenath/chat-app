export interface CallItem {
  id: string;
  name: string;
  avatar: string;
  time: string;
  missed: boolean;
  direction: "incoming" | "outgoing";
  type: "voice" | "video";
}

export const INITIAL_CALLS: CallItem[] = [
  {
    id: "c1",
    name: "Mahsa Nasiri",
    avatar:
      "https://lh3.googleusercontent.com/aida/ALJJyrDX_EIQWNYby_ckIYeCnGZrp-5ZJ3bcVCGf8n9fSL4UT_OX5Wd4G9OoEXodN2eHGP_2xnD5JYAeD2XLFcIdVwjpm4XZJ_grTy_w2I5BmVK3bZVRUMsPnVIGHMIoBMCLy_hjC3xbuUzGKe9erg100tiDIQr0_wrF4udS604WBWovrB4_6nLf0OOBO18NeqlsEfvw2Y6ByX4tGhMsczMCKAZRhTIbpOUkZLmOJkI2_LEFLYEWHQ-I9g",
    time: "12:04 PM",
    missed: true,
    direction: "incoming",
    type: "video",
  },
  {
    id: "c2",
    name: "Bestie!",
    avatar:
      "https://lh3.googleusercontent.com/aida/ALJJyrCkrjiFMTj6J9paCxFmtGtvKpndkPLQEbrxvt2O_3qdtcOmF-Rw2TsYnK7T1DroMIjUa-0wSOtnh64I-Vp2G5EEib2jfK7_d1RJQHKobZ6V1LSk3cOeBhxI7dDXNPvG7JlvFeOKCEBjOCafTACpRWQMVFp-ir-kbonRPNTrtaYEE2zQgFQk7LPFtjeksf05FjPVP98aV7IU2m4Fd_QEJi5B6DWh4wdEmFeWvyZ5lHYExL29WzrUOTs5",
    time: "Yesterday",
    missed: true,
    direction: "incoming",
    type: "voice",
  },
  {
    id: "c3",
    name: "Biggie Buddy",
    avatar:
      "https://lh3.googleusercontent.com/aida/ALJJyrDN2_4mgLnibMH7ZZ7Jebduls7Gy3w-wGvIiClWP0scUMhs7G71Vtgmn7JMaRE4ORUcvBBZQwQxrUFc4rtLIylYtZ30J9JRsIJrQSSiyU0GUuD_Vb_hZI7QLlLatkLAiPEHK99-8rz_kiq4LDBHbWn4aOL5RgjDUDN6Cf1998eF7efRoJrmuhhJpcQJh1PL-3gFKnBkHFb9vuI6hEjXK2ZxPTOV3DHCWzUVVa_A5Pa9CTTFNcTIvOGN",
    time: "Mon 6:45 PM",
    missed: false,
    direction: "outgoing",
    type: "voice",
  },
];
