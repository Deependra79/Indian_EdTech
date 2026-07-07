import OpenAI from "openai";

/**
 * Generate a lesson plan using OpenAI GPT-3.5 Turbo
 * @param {Object} chapterData - Chapter data object
 * @param {number} days - Number of days (1-6)
 * @returns {Promise<import('../types').LessonPlan>}
 */
export const generateLessonPlan = async (chapterData, days) => {
    // Initialize OpenAI
    const apiKey = import.meta.env.VITE_OPENAI_API_KEY;

    if (!apiKey) {
        throw new Error("OpenAI API key not configured. Please add VITE_OPENAI_API_KEY to your .env file");
    }

    const openai = new OpenAI({
        apiKey: apiKey,
        dangerouslyAllowBrowser: true // Required if calling from a Vite/frontend environment
    });

    // Prepare chapter content
    const chapterContent = prepareChapterContent(chapterData);

    const prompt = `
You are an expert curriculum developer and teacher. 
I will provide chapter information from a textbook.
Your task is to create a comprehensive Lesson Plan based strictly on this chapter.

Chapter Information:
Title: ${chapterData.title || 'Unknown Chapter'}
Content: ${chapterContent}

Please structure the output exactly according to the following requirements:
Break the chapter down into EXACTLY ${days} logical "Periods" (Days). The 'periods' array in the JSON response MUST have a length of ${days}.

For each period, create:
- Curriculum Goals (NCF or general standard goals)
- Learning Objectives (specific, measurable objectives)
- A short Introduction script with teacher prompts and expected student responses
- An Exploration section with the lesson headings broken into clear points
- Homework assignment

IMPORTANT FORMATTING RULES FOR SCIENCE/MATH:
- You MUST use proper Unicode characters for all chemical formulas and mathematical equations.
- Do NOT use LaTeX or Markdown formatting for formulas (like $x^2$ or H_2O).
- Instead, use Unicode subscripts and superscripts directly (e.g., H₂O, x², πr²).

Return ONLY valid JSON in this exact structure:
{
  "chapterFocus": "string",
  "numberOfPeriods": ${days},
  "periods": [
    // You must generate exactly ${days} objects in this array, one for each day
    {
      "day": 1,
      "skill": "string",
      "theme": "string",
      "chapterTitle": "${chapterData.title || 'Chapter'}",
      "curriculumGoals": [],
      "learningObjectives": [],
      "additionalResources": [],
      "content": {
        "introduction": { "text": "", "teacherPrompt": "", "studentPrediction": "" },
        "exploration": { "title": "", "points": [] },
        "conclusion": { "summary": "", "discussionQuestion": "", "expectedAnswer": "" },
        "homework": ""
      }
    }
  ]
}
`;

    try {
        const response = await openai.chat.completions.create({
            model: "gpt-3.5-turbo",
            messages: [
                { role: "system", content: "You are a helpful assistant that outputs only valid JSON." },
                { role: "user", content: prompt }
            ],
            response_format: { type: "json_object" }, // Ensures the model returns valid JSON
            temperature: 0.7,
        });

        const text = response.choices[0].message.content;
        const lessonPlan = JSON.parse(text);

        // Validate the response
        if (!lessonPlan.periods || lessonPlan.periods.length !== days) {
            console.error('Invalid lesson plan generated:', lessonPlan);
            throw new Error(`Expected ${days} periods, but got ${lessonPlan.periods?.length || 0}`);
        }

        return lessonPlan;
    } catch (error) {
        console.error('Error generating lesson plan:', error);
        throw new Error(`Failed to generate lesson plan: ${error.message}`);
    }
};

/**
 * Prepare chapter content for AI processing
 */
function prepareChapterContent(chapterData) {
    let content = chapterData.content || chapterData.description || chapterData.summary ||
        `This is a chapter titled "${chapterData.title}".`;

    return content.length > 10000 ? content.substring(0, 10000) + '... [truncated]' : content;
}