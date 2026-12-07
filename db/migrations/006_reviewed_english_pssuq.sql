-- PSSUQ v3 by James R. Lewis. The English items and Q13 note are third-party instrument material.
-- Lewis & Sauro (2021), Table 4, p. 1045 of the preprint. Use with attribution, see p. 1047.
-- The introductory directions are local administration text. Only the calendar date of the review was reported.
WITH catalog(content) AS (
  VALUES ($instrument${
  "instructions": "Think about the tasks you just attempted. Choose how strongly you agree with each statement. You may mark an item as not applicable, leave it unanswered, or add a comment.",
  "scale": {
    "min": 1,
    "max": 7,
    "minLabel": "Strongly agree",
    "maxLabel": "Strongly disagree",
    "notApplicable": "Not applicable"
  },
  "items": [
    {
      "number": 1,
      "text": "Overall, I am satisfied with how easy it is to use this system."
    },
    {
      "number": 2,
      "text": "It was simple to use this system."
    },
    {
      "number": 3,
      "text": "I was able to complete the tasks and scenarios quickly using this system."
    },
    {
      "number": 4,
      "text": "I felt comfortable using this system."
    },
    {
      "number": 5,
      "text": "It was easy to learn to use this system."
    },
    {
      "number": 6,
      "text": "I believe I could become productive quickly using this system."
    },
    {
      "number": 7,
      "text": "The system gave error messages that clearly told me how to fix problems."
    },
    {
      "number": 8,
      "text": "Whenever I made a mistake using the system, I could recover easily and quickly."
    },
    {
      "number": 9,
      "text": "The information (such as on-line help, on-screen messages and other documentation) provided with this system was clear."
    },
    {
      "number": 10,
      "text": "It was easy to find the information I needed."
    },
    {
      "number": 11,
      "text": "The information was effective in helping me complete the tasks and scenarios."
    },
    {
      "number": 12,
      "text": "The organization of information on the system screens was clear."
    },
    {
      "number": 13,
      "text": "The interface of this system was pleasant.",
      "note": "The “interface” includes those items that you use to interact with the system. For example, some components of the interface are the keyboard, the mouse, the microphone, and the screens (including their graphics and language)."
    },
    {
      "number": 14,
      "text": "I liked using the interface of this system."
    },
    {
      "number": 15,
      "text": "This system has all the functions and capabilities I expect it to have."
    },
    {
      "number": 16,
      "text": "Overall, I am satisfied with this system."
    }
  ],
  "review": {
    "date": "2026-12-06",
    "reviewers": [
      "Kelly Christine Alvarenga de Castro",
      "Gotardo Campara"
    ],
    "scope": "English item wording, Table 4"
  }
}$instrument$::jsonb)
)
INSERT INTO instrument_snapshot
  (instrument_version, language, item_count, content, content_sha256, source_citation, protocol_reviewed_at)
SELECT 'PSSUQ-3', 'en', 16, content, encode(sha256(convert_to(content::text, 'UTF8')), 'hex'),
  'Lewis, J. R. & Sauro, J. (2021). Usability and User Experience: Design and Evaluation. Table 4, p. 1045 (preprint). DOI 10.1002/9781119636113.ch38.',
  DATE '2026-12-06'::timestamp AT TIME ZONE 'America/Sao_Paulo'
FROM catalog;
