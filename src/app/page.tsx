"use client";

import { useState } from "react";
import { generateText } from "ai";
import { deepseek } from "@ai-sdk/deepseek";

function getDeepSeekClient() {
  return deepseek("deepseek-chat");
}

const VIOLATION_TYPES = [
  "Property Maintenance",
  "Zoning Violation",
  "Building Code Violation",
  "Noise Violation",
  "Weed/Overgrowth",
  "Parking Violation",
  "Sign Violation",
  "Vacant Building",
  "Other",
];
const REASON_OPTIONS = ["Genuine Mistake / Unaware", "Disputed (Contesting)", "Already Correcting / In Process", "Financial Hardship"];
const REQUEST_OPTIONS = ["Extension to Correct", "Fine Reduction", "Fine Waiver", "Payment Plan for Fines", "No Specific Request"];

type Section = { title: string; fields: { label: string; key: string; type: string; placeholder: string; options?: string[]; required?: boolean }[] };

const SECTIONS: Section[] = [
  {
    title: "Violation Details",
    fields: [
      { label: "Violation Type", key: "violationType", type: "select", placeholder: "Select violation type...", options: VIOLATION_TYPES },
      { label: "Property Address", key: "address", type: "text", placeholder: "123 Main St, City, State ZIP", required: true },
      { label: "Parcel Number (Tax ID)", key: "parcel", type: "text", placeholder: "Parcel or tax ID number" },
      { label: "Violation Description from Notice", key: "description", type: "textarea", placeholder: "Copy or summarize the violation description from the notice...", required: true },
    ],
  },
  {
    title: "Timeline & Status",
    fields: [
      { label: "Response Deadline (from notice)", key: "deadline", type: "text", placeholder: "e.g., March 15, 2026" },
      { label: "Date Violation Was Issued", key: "issuedDate", type: "text", placeholder: "e.g., March 1, 2026" },
      { label: "Reason for Violation", key: "reason", type: "select", placeholder: "Select reason...", options: REASON_OPTIONS },
      { label: "Correction Status", key: "correctionStatus", type: "textarea", placeholder: "Has the violation been corrected? Is it in progress? Describe the current status..." },
    ],
  },
  {
    title: "Your Request",
    fields: [
      { label: "Requested Accommodation", key: "request", type: "select", placeholder: "Select request (if any)...", options: REQUEST_OPTIONS },
      { label: "Additional Context / Explanation", key: "context", type: "textarea", placeholder: "Provide any additional context, explanation, or information you want to include in your response..." },
      { label: "Contractor/Vendor Engaged (if any)", key: "contractor", type: "text", placeholder: "Name of contractor or vendor working on correction" },
    ],
  },
];

export default function CodeViolationPage() {
  const [formData, setFormData] = useState<Record<string, string>>({});
  const [output, setOutput] = useState<string>("");
  const [loading, setLoading] = useState(false);
  const [activeSection, setActiveSection] = useState(0);

  const handleChange = (key: string, value: string) => {
    setFormData((prev) => ({ ...prev, [key]: value }));
  };

  const handleGenerate = async () => {
    setLoading(true);
    setOutput("");
    try {
      const { text } = await generateText({
        model: getDeepSeekClient(),
        prompt: `You are an expert municipal code compliance attorney. Generate a complete code violation response package for the following violation notice.

VIOLATION INFORMATION:
${Object.entries(formData).map(([k, v]) => `${k}: ${v}`).join("\n")}

Generate a comprehensive code violation response package containing ALL of the following documents:

# CODE VIOLATION RESPONSE PACKAGE

## 1. FORMAL RESPONSE LETTER
Write a professionally formatted formal response letter to the code enforcement department or municipal authority:
- Proper letter format with date, recipient address, subject line referencing violation notice number
- Clear, factual statement acknowledging receipt of the notice
- Summary of the violation and your position (conceding, correcting, or contesting)
- Any correction already completed or currently underway
- Your requested outcome and commitment to compliance
- Professional, cooperative tone throughout

## 2. CORRECTION PLAN WITH TIMELINE
Create a detailed correction plan including:
- Specific correction actions to be taken
- Responsible parties for each action
- Start and completion dates for each step
- Verification method (photos, inspector sign-off, etc.)
- Contingency plans if delays arise
Format as a professional project plan with milestones.

## 3. DOCUMENTATION CHECKLIST
Create a comprehensive checklist of documentation to include with the response:
- Copy of the original violation notice
- Proof of ownership or occupancy authorization
- Photographs showing current condition and correction (before/after)
- Contractor estimates or invoices
- Permit applications (if applicable)
- Correspondence with relevant parties
- Any prior communications about the property

## 4. EXTENSION REQUEST (if applicable)
If the respondent is requesting an extension or is in process of correction, generate a formal extension request including:
- Reason for extension request
- Proposed new deadline
- Progress already made
- Commitment to completion
- Any hardship justification

## 5. FINE ABATEMENT REQUEST (if applicable)
If the respondent is requesting fine reduction or waiver, generate a formal fine abatement request including:
- Summary of the violation and circumstances
- Good faith efforts to comply or correct
- Financial hardship documentation framework (if applicable)
- Comparison to similar violations and fines
- Request for fine reduction/waiver with specific amount sought
- Commitment to future compliance

## 6. APPEAL NOTICE (if contesting)
If the respondent is contesting the violation, generate a formal appeal notice including:
- Statement that the violation is disputed
- Grounds for the appeal (factual error, procedural defect, misapplication of code, etc.)
- Supporting evidence description
- Request for appeal hearing
- Legal basis for contesting

## 7. VENDOR CONTACT FRAMEWORK
Provide a framework for engaging contractors/vendors to address the violation:
- Questions to ask potential contractors
- What documentation to request from contractors
- Typical timelines for common violation types
- Cost estimate ranges for common corrections
- Verification and quality control checklist

## 8. FOLLOW-UP INSPECTION REQUEST
Generate a request for follow-up inspection once corrections are complete, including:
- Confirmation that corrections have been made
- Request for official inspection
- Contact information for scheduling
- Offer to provide documentation of corrections

All documents should be professionally formatted, legally appropriate, and immediately usable for submission to a municipal code enforcement office.`,
      });
      setOutput(text);
    } catch (err) {
      setOutput(`Error: ${err instanceof Error ? err.message : String(err)}`);
    }
    setLoading(false);
  };

  const currentFields = SECTIONS[activeSection]?.fields || [];

  return (
    <div className="min-h-screen bg-gradient-to-br from-[#0a0a0f] to-[#1a1a2e] text-white">
      <div className="max-w-6xl mx-auto p-6">
        <div className="mb-8">
          <h1 className="text-3xl font-bold text-purple-400 mb-1">Municipal Code Violation Response Letter Generator</h1>
          <p className="text-gray-400 text-sm">Generate professional response packages for code violation notices</p>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          <div className="bg-[#12122a] border border-purple-900/40 rounded-xl p-6">
            <div className="flex flex-wrap gap-2 mb-6">
              {SECTIONS.map((s, i) => (
                <button
                  key={i}
                  onClick={() => setActiveSection(i)}
                  className={`px-3 py-1.5 rounded-lg text-xs font-medium transition-all ${
                    activeSection === i ? "bg-purple-600 text-white" : "bg-[#1a1a2e] text-gray-400 hover:text-white border border-gray-700"
                  }`}
                >
                  {s.title}
                </button>
              ))}
            </div>

            <div className="space-y-4">
              {currentFields.map((field) => (
                <div key={field.key}>
                  <label className="block text-xs text-gray-400 mb-1">
                    {field.label} {field.required && <span className="text-purple-400">*</span>}
                  </label>
                  {field.type === "textarea" ? (
                    <textarea
                      className="w-full bg-[#1a1a2e] border border-gray-700 rounded-lg px-3 py-2 text-sm text-white focus:border-purple-500 focus:outline-none resize-y"
                      rows={4}
                      placeholder={field.placeholder}
                      value={formData[field.key] || ""}
                      onChange={(e) => handleChange(field.key, e.target.value)}
                    />
                  ) : field.type === "select" ? (
                    <select
                      className="w-full bg-[#1a1a2e] border border-gray-700 rounded-lg px-3 py-2 text-sm text-white focus:border-purple-500 focus:outline-none"
                      value={formData[field.key] || ""}
                      onChange={(e) => handleChange(field.key, e.target.value)}
                    >
                      <option value="">{field.placeholder}</option>
                      {field.options?.map((o) => <option key={o} value={o}>{o}</option>)}
                    </select>
                  ) : (
                    <input
                      type="text"
                      className="w-full bg-[#1a1a2e] border border-gray-700 rounded-lg px-3 py-2 text-sm text-white focus:border-purple-500 focus:outline-none"
                      placeholder={field.placeholder}
                      value={formData[field.key] || ""}
                      onChange={(e) => handleChange(field.key, e.target.value)}
                    />
                  )}
                </div>
              ))}
            </div>

            <div className="flex justify-between mt-6">
              <button
                onClick={() => setActiveSection((s) => Math.max(0, s - 1))}
                disabled={activeSection === 0}
                className="px-4 py-2 rounded-lg text-sm bg-gray-700 hover:bg-gray-600 disabled:opacity-30 transition-all"
              >
                ← Back
              </button>
              {activeSection < SECTIONS.length - 1 ? (
                <button
                  onClick={() => setActiveSection((s) => s + 1)}
                  className="px-4 py-2 rounded-lg text-sm bg-purple-600 hover:bg-purple-500 transition-all"
                >
                  Next →
                </button>
              ) : (
                <button
                  onClick={handleGenerate}
                  disabled={loading}
                  className="px-6 py-2 rounded-lg text-sm bg-purple-600 hover:bg-purple-500 disabled:opacity-50 transition-all font-medium"
                >
                  {loading ? "Generating..." : "Generate Response"}
                </button>
              )}
            </div>
          </div>

          <div className="bg-[#12122a] border border-purple-900/40 rounded-xl p-6">
            <h2 className="text-sm font-semibold text-purple-300 mb-4">Generated Response Package</h2>
            {output ? (
              <div className="prose prose-invert prose-sm max-w-none whitespace-pre-wrap text-gray-200 overflow-y-auto max-h-[600px]">
                {output}
              </div>
            ) : (
              <div className="text-gray-500 text-sm italic mt-8 text-center">
                Complete the form and click &quot;Generate Response&quot; to produce a complete response package.
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
