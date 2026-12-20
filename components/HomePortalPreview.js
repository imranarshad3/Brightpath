import Link from "next/link";
import { useState } from "react";
import Icon from "./Icons";

const previews = [
  {
    role: ["Student", "طالب علم"],
    icon: "book",
    rows: [
      ["Mathematics lesson", "ریاضی کا سبق", "Fractions and equivalent values", "کسر اور مساوی قدریں"],
      ["Science homework", "سائنس کا ہوم ورک", "Due Thursday", "جمعرات تک جمع کروائیں"],
      ["Class timetable", "جماعت کا ٹائم ٹیبل", "Next period · English", "اگلا پیریڈ · انگریزی"],
    ],
  },
  {
    role: ["Parent", "والدین"],
    icon: "users",
    rows: [
      ["Attendance this week", "اس ہفتے کی حاضری", "5 of 5 days present", "پانچوں دن حاضر"],
      ["Latest result", "تازہ نتیجہ", "Mathematics · 18 of 20", "ریاضی · ۲۰ میں سے ۱۸"],
      ["Fee statement", "فیس کی تفصیل", "December instalment paid", "دسمبر کی قسط ادا ہو گئی"],
    ],
  },
  {
    role: ["Teacher", "استاد"],
    icon: "clipboard",
    rows: [
      ["Morning attendance", "صبح کی حاضری", "Class 7 · 24 present", "جماعت ہفتم · ۲۴ حاضر"],
      ["Homework review", "ہوم ورک کا جائزہ", "8 submissions to review", "۸ کام جائزے کے لیے"],
      ["Upcoming exam", "آنے والا امتحان", "Science · Date sheet published", "سائنس · ڈیٹ شیٹ شائع ہو گئی"],
    ],
  },
];

export default function HomePortalPreview({ ur }) {
  const [selected, setSelected] = useState(0);
  const language = ur ? 1 : 0;
  const preview = previews[selected];

  return (
    <section className="section home-preview" aria-labelledby="home-preview-title">
      <div>
        <h2 id="home-preview-title">{ur ? "اسکول پورٹل کی ایک جھلک" : "See what a school day looks like online"}</h2>
        <p>{ur ? "نمونہ ریکارڈز کے ساتھ طالب علم، والدین اور استاد کا منظر دیکھیں۔" : "Switch between student, parent and teacher views using sample school records."}</p>
        <Link className="btn btn-ghost" href="/portals">
          {ur ? "تمام پورٹلز دیکھیں" : "Explore all portals"}
          <Icon name="arrowRight" size={16} flipRtl />
        </Link>
      </div>
      <div className="home-preview-panel">
        <div className="home-preview-options" role="group" aria-label={ur ? "پورٹل منتخب کریں" : "Preview role"}>
          {previews.map(({ role }, index) => (
            <button key={role[0]} type="button" aria-pressed={selected === index} aria-controls="home-preview-records" onClick={() => setSelected(index)}>
              {role[language]}
            </button>
          ))}
        </div>
        <div id="home-preview-records" aria-live="polite">
          <h3><Icon name={preview.icon} size={20} /> {preview.role[language]}</h3>
          <dl>
            {preview.rows.map((row) => (
              <div key={row[0]}>
                <dt>{row[language]}</dt>
                <dd>{row[language + 2]}</dd>
              </div>
            ))}
          </dl>
        </div>
      </div>
    </section>
  );
}

export function HomeAdmissionsQuestions({ ur }) {
  return (
    <section className="section home-questions" aria-labelledby="home-questions-title">
      <h2 id="home-questions-title">{ur ? "درخواست دینے سے پہلے" : "Before you apply"}</h2>
      <details>
        <summary>{ur ? "کون سی جماعتیں دستیاب ہیں؟" : "Which grades can I apply for?"}</summary>
        <p>{ur ? "پلے گروپ سے جماعت دہم تک۔" : "BrightPath offers Play Group through Class 10."} <Link href="/classes">{ur ? "جماعتیں دیکھیں" : "View all classes"}</Link></p>
      </details>
      <details>
        <summary>{ur ? "میں اسکول سے کیسے رابطہ کروں؟" : "How can I ask about admissions?"}</summary>
        <p>{ur ? "داخلے یا کیمپس کی ملاقات کے بارے میں ہماری ٹیم سے رابطہ کریں۔" : "Ask the school team about applying or arranging a campus visit."} <Link href="/contact">{ur ? "رابطہ کریں" : "Contact the school"}</Link></p>
      </details>
    </section>
  );
}
