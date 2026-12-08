const AR: Record<string, string> = {
  Cairo: "القاهرة", Giza: "الجيزة", Alexandria: "الإسكندرية", Qalyubia: "القليوبية", Dakahlia: "الدقهلية",
  Sharqia: "الشرقية", Gharbia: "الغربية", Monufia: "المنوفية", Beheira: "البحيرة", "Kafr El Sheikh": "كفر الشيخ",
  Damietta: "دمياط", "Port Said": "بورسعيد", Ismailia: "الإسماعيلية", Suez: "السويس", Faiyum: "الفيوم",
  "Beni Suef": "بني سويف", Minya: "المنيا", Asyut: "أسيوط", Sohag: "سوهاج", Qena: "قنا", Luxor: "الأقصر",
  Aswan: "أسوان", "Red Sea": "البحر الأحمر", "New Valley": "الوادي الجديد", Matrouh: "مطروح",
  "North Sinai": "شمال سيناء", "South Sinai": "جنوب سيناء",
};
export const govLabel = (name: string, locale: string) => (locale === "ar" ? AR[name] ?? name : name);
