/** Exact welcome sequence — each item plays separately, no mixing languages per sentence. */
export const WELCOME_SEQUENCE: { text: string; language: "en" | "ar" }[] = [
  { text: "Hello, welcome to Assistive Reader.", language: "en" },
  { text: "For English, say English.", language: "en" },
  {
    text: "مرحباً بك في تطبيق القارئ المساعد.",
    language: "ar",
  },
  { text: "لاختيار اللغة العربية، قل عربي.", language: "ar" },
  { text: "لقراءة المستندات، قل مستند.", language: "ar" },
  { text: "لاكتشاف إشارات الطريق، قل إشارات.", language: "ar" },
];
