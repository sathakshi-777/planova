const express = require("express");
const cors = require("cors");
require("dotenv").config();

const app = express();

app.use(cors());
app.use(express.json({ limit: "10mb" }));

// Test backend
app.get("/", (req, res) => {
  res.send("PLANOVA Backend is running!");
});

// Analyze syllabus using Gemini AI
app.post("/api/analyze-syllabus", async (req, res) => {
  console.log("Analyze syllabus API called!");
  try {
    const { syllabusText } = req.body;

    if (!syllabusText || !syllabusText.trim()) {
      return res.status(400).json({
        error: "Syllabus text is required."
      });
    }

    if (!process.env.GEMINI_API_KEY) {
      return res.status(500).json({
        error: "Gemini API key is missing."
      });
    }

    const { GoogleGenAI } = await import("@google/genai");

    const ai = new GoogleGenAI({
      apiKey: process.env.GEMINI_API_KEY
    });

    let response;
    let attempts = 0;

    // Retry temporary Gemini errors up to 3 times
    while (attempts < 3) {
      try {
        console.log("Sending syllabus to Gemini...");
        response = await ai.models.generateContent({
          model: "gemini-3.5-flash-lite",

          config: {
            responseMimeType: "application/json",

            responseSchema: {
              type: "OBJECT",
              properties: {
                units: {
                  type: "ARRAY",
                  items: {
                    type: "OBJECT",
                    properties: {
                      unitName: {
                        type: "STRING"
                      },

                      topics: {
                        type: "ARRAY",
                        items: {
                          type: "OBJECT",
                          properties: {
                            topicName: {
                              type: "STRING"
                            },

                            subtopics: {
                              type: "ARRAY",
                              items: {
                                type: "STRING"
                              }
                            }
                          },
                          required: ["topicName", "subtopics"]
                        }
                      }
                    },
                    required: ["unitName", "topics"]
                  }
                }
              },
              required: ["units"]
            }
          },

          contents: `Extract the academic syllabus into units, topics and subtopics.

Syllabus:
${syllabusText}

Rules:
1. Preserve the original unit names wherever possible.
2. Include only topics supported by the syllabus.
3. Do not invent missing subtopics.
4. Return an empty array if a section has no information.
5. Preserve the original syllabus order.`
        });
console.log("Gemini response received:", response.text);
        break;

      } catch (error) {
        attempts++;

        const retryableErrors = [429, 500, 502, 503, 504];

        if (
          attempts >= 3 ||
          !retryableErrors.includes(error.status)
        ) {
          throw error;
        }

        console.log(`Gemini retry ${attempts}/3...`);

        await new Promise(resolve =>
          setTimeout(resolve, attempts * 3000)
        );
      }
    }

    if (!response || !response.text) {
      throw new Error("Gemini returned an empty response.");
    }

    res.json({
      success: true,
      analysis: JSON.parse(response.text)
    });

  } catch (error) {
    console.error("Gemini API Error:", error);

    res.status(500).json({
      error: "Unable to analyze the syllabus.",
      details: error.message
    });
  }
});

// GENERATE SKILL ROADMAP API

app.post("/api/generate-skill-roadmap", async (req, res) => {
  try {
    const { skillName, currentLevel, targetLevel } = req.body;

    if (!skillName || !currentLevel || !targetLevel) {
      return res.status(400).json({
        error: "Skill name and levels are required."
      });
    }

    if (!process.env.GEMINI_API_KEY) {
      return res.status(500).json({
        error: "Gemini API key is missing."
      });
    }

    const { GoogleGenAI } = await import("@google/genai");

    const ai = new GoogleGenAI({
      apiKey: process.env.GEMINI_API_KEY
    });

    const response = await ai.models.generateContent({
      model: "gemini-3.5-flash-lite",

      config: {
        responseMimeType: "application/json",

        responseSchema: {
          type: "OBJECT",
          properties: {
            skillName: { type: "STRING" },
            modules: {
              type: "ARRAY",
              items: {
                type: "OBJECT",
                properties: {
                  moduleName: { type: "STRING" },
                  concepts: {
                    type: "ARRAY",
                    items: {
                      type: "OBJECT",
                      properties: {
                        conceptName: { type: "STRING" },
                        subtopics: {
                          type: "ARRAY",
                          items: { type: "STRING" }
                        },
                        estimatedHours: { type: "NUMBER" }
                      },
                      required: [
                        "conceptName",
                        "subtopics",
                        "estimatedHours"
                      ]
                    }
                  }
                },
                required: ["moduleName", "concepts"]
              }
            }
          },
          required: ["skillName", "modules"]
        }
      },

      contents: `Create a detailed concept-wise learning roadmap.

Skill: ${skillName}
Current Level: ${currentLevel}
Target Level: ${targetLevel}

Rules:
1. Arrange concepts in the correct learning sequence, from fundamentals to advanced topics.
2. Include real concepts such as Python variables, data types, operators, conditions, loops, functions, lists, dictionaries and OOP when the skill is Python.
3. Divide concepts into meaningful learning modules.
4. Include practical subtopics under every concept.
5. Give a realistic estimated learning time in hours for each concept.
6. Do not skip essential prerequisite concepts.
7. Adjust the roadmap to the user's current and target levels.
8. Return valid structured JSON.`
    });

    if (!response || !response.text) {
      throw new Error("Gemini returned an empty roadmap.");
    }

    res.json({
      success: true,
      roadmap: JSON.parse(response.text)
    });

  } catch (error) {
    console.error("Skill Roadmap API Error:", error);

    res.status(500).json({
      error: "Unable to generate skill roadmap.",
      details: error.message
    });
  }
});

// Start server
const PORT = process.env.PORT || 5000;

app.listen(PORT, () => {
  console.log(`PLANOVA server running on port ${PORT}`);
});
