import Groq from "groq-sdk"
import { ENV } from "../config/env.js"
import ApiError from "./ApiError.js"

// Initialize Groq client
const groq = new Groq({
  apiKey: ENV.GROQ_API_KEY,
})

// ─────────────────────────────────────────────
// 1. GENERATE JOB DESCRIPTION FROM SCRATCH
// ─────────────────────────────────────────────
export const generateJobDescription = async ({
  title,
  skills,
  jobType,
  experienceRequired,
  location,
  companyName,
}) => {
  try {
    const prompt = `You are an expert HR professional. Write a professional job description for the following role.

Job Details:
- Title: ${title}
- Company: ${companyName || "Our Company"}
- Required Skills: ${skills.join(", ")}
- Job Type: ${jobType}
- Experience Required: ${experienceRequired || "Not specified"}
- Location: ${location || "Remote"}

Write a complete job description with these sections:
1. About the Role (2-3 sentences)
2. Key Responsibilities (5-6 bullet points)
3. Required Skills & Qualifications (4-5 bullet points)
4. Nice to Have (2-3 bullet points)
5. What We Offer (3-4 bullet points)

Keep the tone professional but engaging.
Do not include salary information.
Return only the job description text, no extra commentary.`

    const response = await groq.chat.completions.create({
      model: ENV.GROQ_MODEL,
      messages: [
        {
          role: "user",
          content: prompt,
        },
      ],
      max_tokens: 1024,
      temperature: 0.7,
    })

    const description = response.choices[0].message.content.trim()
    return description
  } catch (error) {
    console.error("Groq API error →", error.message)
    throw new ApiError(
      500,
      "AI service is currently unavailable. Please write the description manually."
    )
  }
}

// ─────────────────────────────────────────────
// 2. IMPROVE EXISTING JOB DESCRIPTION
// ─────────────────────────────────────────────
export const improveJobDescription = async ({ description, title }) => {
  try {
    if (!description || description.trim().length < 20) {
      throw new ApiError(
        400,
        "Description is too short to improve. Please write more content."
      )
    }

    const prompt = `You are an expert HR professional. Improve the following job description for a ${title || "job"} role.

Original description:
${description}

Improve it by:
1. Fixing grammar and spelling errors
2. Making it more professional and engaging
3. Structuring it clearly with proper sections if not already structured
4. Removing vague language and replacing with specific requirements
5. Keeping all the original information — do not add fake details

Return only the improved job description text, no commentary or explanation.`

    const response = await groq.chat.completions.create({
      model: ENV.GROQ_MODEL,
      messages: [
        {
          role: "user",
          content: prompt,
        },
      ],
      max_tokens: 1024,
      temperature: 0.7,
    })

    const improved = response.choices[0].message.content.trim()
    return improved
  } catch (error) {
    if (error instanceof ApiError) throw error

    console.error("Groq API error →", error.message)
    throw new ApiError(
      500,
      "AI service is currently unavailable. Please try again."
    )
  }
}