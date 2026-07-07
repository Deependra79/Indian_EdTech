import React, { useState } from 'react';
import { BookOpen, GraduationCap, Calendar, Download, Loader2 } from 'lucide-react';

/**
 * @typedef {import('../types').LessonPlan} LessonPlan
 * @typedef {import('../types').LessonPeriod} LessonPeriod
 */

/**
 * Helper to parse bold text (**text**)
 */
const formatText = (text) => {
    if (!text) return text;

    // Split by bold syntax
    const parts = text.split(/(\*\*.*?\*\*)/g);

    return parts.map((part, index) => {
        if (part.startsWith('**') && part.endsWith('**')) {
            return <strong key={index} className="font-bold text-gray-900">{part.slice(2, -2)}</strong>;
        }
        return part;
    });
};

/**
 * @param {Object} props
 * @param {LessonPeriod} props.period
 */
const PeriodCard = ({ period }) => {
    return (
        <div className="mb-12">
            {/* Table/Grid Section - Keep this block together */}
            <div className="border-2 border-orange-400 rounded-xl overflow-hidden bg-white shadow-sm mb-6 pdf-avoid-break">
                {/* Header Row */}
                <div className="grid grid-cols-2 border-b-2 border-orange-400 divide-x-2 divide-orange-400">
                    <div className="p-3 bg-orange-50 font-bold text-gray-900 flex items-center gap-2">
                        <Calendar className="w-4 h-4 text-orange-600" />
                        <span className="font-bold">Period/Day: {period.day}</span>
                    </div>
                    <div className="p-3 font-bold text-gray-800 flex items-center gap-2">
                        <GraduationCap className="w-4 h-4 text-orange-600" />
                        <span className="font-bold">Skill: {period.skill}</span>
                    </div>
                </div>

                {/* Theme/Chapter Row */}
                <div className="grid grid-cols-2 border-b-2 border-orange-400 divide-x-2 divide-orange-400">
                    <div className="p-4">
                        <span className="font-extrabold text-gray-900 block mb-1 uppercase text-xs tracking-wider">Theme:</span>
                        <span className="text-gray-900 font-bold text-lg">{period.theme}</span>
                    </div>
                    <div className="p-4">
                        <span className="font-extrabold text-gray-900 block mb-1 uppercase text-xs tracking-wider">Chapter:</span>
                        <span className="text-gray-900 font-bold text-lg">{period.chapterTitle}</span>
                    </div>
                </div>

                {/* Goals/Objectives Row */}
                <div className="grid grid-cols-2 border-b-2 border-orange-400 divide-x-2 divide-orange-400 min-h-[200px]">
                    <div className="p-4">
                        <h4 className="font-extrabold text-gray-900 mb-3 uppercase text-sm tracking-wide border-b border-orange-200 pb-1 inline-block pdf-avoid-break">NCF Curriculum Goals:</h4>
                        <ul className="list-disc pl-5 space-y-2 marker:text-orange-500">
                            {period.curriculumGoals.map((goal, idx) => (
                                <li key={idx} className="text-gray-800 leading-relaxed font-medium">
                                    {formatText(goal)}
                                </li>
                            ))}
                        </ul>
                    </div>
                    <div className="p-4">
                        <h4 className="font-extrabold text-gray-900 mb-3 uppercase text-sm tracking-wide border-b border-orange-200 pb-1 inline-block pdf-avoid-break">Learning Objectives:</h4>
                        <ul className="list-disc pl-5 space-y-2 marker:text-orange-500">
                            {period.learningObjectives.map((obj, idx) => (
                                <li key={idx} className="text-gray-800 leading-relaxed font-medium">
                                    {formatText(obj)}
                                </li>
                            ))}
                        </ul>
                    </div>
                </div>

                {/* Footer Row */}
                <div className="p-4 bg-orange-50/50">
                    <span className="font-extrabold text-gray-900 uppercase text-sm tracking-wide">Additional Resources: </span>
                    <span className="text-gray-800 font-semibold">{period.additionalResources.join(', ')}</span>
                </div>
            </div>

            {/* Content Flow Section */}
            <div className="bg-white rounded-xl p-8 border border-gray-200 shadow-sm space-y-8">
                {/* Introduction */}
                <section className="pdf-avoid-break">
                    <h3 className="text-blue-700 text-xl font-extrabold mb-4 border-b pb-2 pdf-avoid-break">Introduction</h3>
                    <div className="prose max-w-none text-gray-800">
                        <p className="mb-4 font-medium text-lg">{formatText(period.content.introduction.text)}</p>
                        <div className="bg-blue-50 p-5 rounded-lg border-l-4 border-blue-500 shadow-sm pdf-avoid-break">
                            <p className="font-bold text-gray-900 mb-2 text-lg">
                                Guide a discussion by asking: {formatText(period.content.introduction.teacherPrompt)}
                            </p>
                            <p className="italic text-gray-700 font-medium">
                                (({formatText(period.content.introduction.studentPrediction)}))
                            </p>
                        </div>
                    </div>
                </section>

                {/* Exploration */}
                <section>
                    <h3 className="text-blue-700 text-xl font-extrabold mb-4 border-b pb-2 pdf-avoid-break">Exploration</h3>
                    <div className="pdf-avoid-break">
                        <h4 className="text-gray-900 font-bold text-lg mb-3">{period.content.exploration.title}</h4>
                        <ul className="list-disc pl-5 space-y-3 text-gray-800 marker:text-blue-500">
                            {period.content.exploration.points.map((point, i) => (
                                <li key={i} className="font-medium leading-relaxed text-lg">{formatText(point)}</li>
                            ))}
                        </ul>
                    </div>
                </section>

                {/* Conclusion */}
                <section className="pdf-avoid-break">
                    <h3 className="text-blue-700 text-xl font-extrabold mb-4 border-b pb-2 pdf-avoid-break">Conclusion</h3>
                    <div className="mb-6">
                        <h4 className="text-blue-600 font-bold mb-2 uppercase text-sm tracking-wide pdf-avoid-break">Summary</h4>
                        <p className="text-gray-800 font-medium text-lg">
                            <span className="font-bold text-gray-900">Explain to students that: </span>
                            {formatText(period.content.conclusion.summary)}
                        </p>
                    </div>
                    <div className="bg-gray-50 p-5 rounded-lg border border-gray-200 pdf-avoid-break">
                        <p className="font-bold text-gray-900 mb-1 text-lg">
                            Guide a discussion by asking: {period.content.conclusion.discussionQuestion}
                        </p>
                        <p className="italic text-gray-700 font-medium">
                            ({period.content.conclusion.expectedAnswer})
                        </p>
                    </div>
                </section>

                {/* Homework */}
                <section className="pdf-avoid-break">
                    <h3 className="text-blue-700 text-xl font-extrabold mb-4 border-b pb-2 pdf-avoid-break">Homework</h3>
                    <p className="text-gray-900 font-bold bg-yellow-50 p-5 rounded-lg border border-yellow-200 inline-block w-full">
                        {period.content.homework}
                    </p>
                </section>
            </div>
        </div>
    );
};

/**
 * @param {Object} props
 * @param {LessonPlan} props.data
 */
const LessonPlanView = ({ data }) => {
    const [isDownloading, setIsDownloading] = useState(false);

    const handleDownload = () => {
        setIsDownloading(true);
        const element = document.getElementById('lesson-plan-content');

        // Configuration for html2pdf - Optimized for file size
        const opt = {
            margin: [10, 10], // Small margins
            filename: `Lesson_Plan_${data.chapterFocus.replace(/[^a-z0-9]/gi, '_')}.pdf`,
            image: { type: 'jpeg', quality: 0.60 }, // Reduced quality for compression
            html2canvas: { scale: 1.2, useCORS: true, letterRendering: true }, // Reduced scale
            jsPDF: { unit: 'mm', format: 'a4', orientation: 'portrait', compress: true },
            pagebreak: { mode: ['css', 'legacy'] }
        };

        // @ts-ignore
        if (window.html2pdf) {
            // @ts-ignore
            window.html2pdf().set(opt).from(element).save().then(() => {
                setIsDownloading(false);
            }).catch((err) => {
                console.error("PDF Generation failed", err);
                setIsDownloading(false);
            });
        } else {
            console.error("html2pdf not loaded");
            alert("PDF generator not loaded yet. Please try again in a moment.");
            setIsDownloading(false);
        }
    };

    return (
        <div className="max-w-5xl mx-auto animate-in fade-in duration-700">
            {/* Master Header */}
            <div className="bg-white rounded-2xl shadow-sm border border-gray-200 p-8 mb-10 no-print">
                <div className="flex justify-between items-start mb-6">
                    <h1 className="text-3xl font-bold text-gray-900">
                        Lesson Plan: {data.chapterFocus}
                    </h1>
                    <div className="flex items-center gap-3">
                        <span className="bg-gray-100 text-gray-600 px-4 py-2 rounded-full text-sm font-mono">
                            {new Date().toLocaleDateString()}
                        </span>
                        <button
                            onClick={handleDownload}
                            disabled={isDownloading}
                            className="flex items-center gap-2 px-4 py-2 bg-gray-900 text-white rounded-full hover:bg-gray-800 transition-colors shadow-sm disabled:opacity-70 disabled:cursor-not-allowed font-semibold"
                        >
                            {isDownloading ? (
                                <>
                                    <Loader2 className="w-4 h-4 animate-spin" />
                                    <span>Compressing & Saving...</span>
                                </>
                            ) : (
                                <>
                                    <Download className="w-4 h-4" />
                                    <span>Download PDF</span>
                                </>
                            )}
                        </button>
                    </div>
                </div>

                <div className="space-y-4">
                    <div>
                        <span className="text-gray-500 uppercase text-xs font-extrabold tracking-wider">Chapter Focus</span>
                        <p className="text-xl font-bold text-gray-900">{data.chapterFocus}</p>
                    </div>
                    <div>
                        <span className="text-gray-500 uppercase text-xs font-extrabold tracking-wider">Number of Periods</span>
                        <p className="text-xl font-bold text-gray-900">{data.numberOfPeriods}</p>
                    </div>
                </div>
            </div>

            {/* PDF Content Container */}
            <div id="lesson-plan-content" className="bg-white p-4 sm:p-8 md:p-10">
                {/* PDF-only Header */}
                <div className="mb-10 border-b-4 border-orange-500 pb-6">
                    <h1 className="text-4xl font-extrabold text-gray-900 mb-2 pdf-avoid-break">Lesson Plan</h1>
                    <h2 className="text-2xl font-bold text-gray-700 pdf-avoid-break">{data.chapterFocus}</h2>
                    <p className="text-gray-500 mt-2 font-medium">Generated on {new Date().toLocaleDateString()}</p>
                </div>

                {/* Periods */}
                <div className="space-y-12">
                    {data.periods.map((period) => (
                        <PeriodCard key={period.day} period={period} />
                    ))}
                </div>
            </div>
        </div>
    );
};

export default LessonPlanView;
