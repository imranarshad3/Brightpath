'use client';
import ExamSchedulePanel from '@/components/ExamSchedulePanel';
import { useApp } from '@/components/AppProvider';

export default function ExamsClient({ initialExams = [], canManage = false }) {
  const { lang } = useApp();
  const ur = lang === 'ur';
  return (
    <div className="container page">
      <div className="page-head">
        <span className="eyebrow">{ur ? 'امتحانات' : 'Assessments'}</span>
        <h1>{ur ? 'امتحانی ڈیٹ شیٹ' : 'Examination Datesheet'}</h1>
        <p>
          {ur
            ? 'شائع شدہ امتحانی شیڈول، مضامین، اوقات اور ہدایات ایک جگہ دیکھیں۔'
            : 'Published examination schedule with subjects, timings, rooms and instructions for your section.'}
        </p>
      </div>
      <ExamSchedulePanel initialExams={initialExams} canManage={canManage} />
    </div>
  );
}
