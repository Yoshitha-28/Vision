// constants.js
const { SchemaType } = require('@google/generative-ai');

const ANALYSIS_PROMPT = `
Analyze the person in this image. Based ONLY on visual cues, provide an assessment in JSON format.
- For 'demographics.ageGroup', classify strictly as one of: 'Toddler', 'Young Child', 'Teenager', 'Young Adult', 'Adult', 'Senior Citizen'. If uncertain, pick the closest.
- For 'demographics.ageBracket', provide a coarse age range string like '0-3', '4-9', '13-17', '18-24', '25-39', '40-64', '65+'.
- For 'genderPresentation', describe visual presentation only (e.g., 'Presents as masculine', 'Presents as feminine', 'Androgynous presentation'). Do NOT infer gender identity.
- For 'disabilityVisibility', only mention clearly visible aids like a wheelchair or white cane. If none, state 'None visible'.
- For 'emotionalState', provide a primaryEmotion (e.g., 'Calm', 'Happy', 'Sad', 'Angry', 'Afraid', 'Surprised', 'Neutral') and 'valence' ('Negative'|'Neutral'|'Positive'). Keep language neutral. You may add brief 'notes'.
- For 'injurySigns', note visible or implied signs (e.g., 'Cuts on face', 'Bruising on arm'). If none, state 'None visible'/'None audible'.
- If no person is clearly visible or the image is unclear, return null for all values.
`;

const ANALYSIS_SCHEMA = {
  type: SchemaType.OBJECT,
  properties: {
    demographics: {
      type: SchemaType.OBJECT,
      properties: {
        ageGroup: { type: SchemaType.STRING, description: "One of: Toddler, Young Child, Teenager, Young Adult, Adult, Senior Citizen.", nullable: true },
        ageBracket: { type: SchemaType.STRING, description: "Coarse age range (e.g., '0-3', '4-9', '13-17', '18-24', '25-39', '40-64', '65+').", nullable: true },
        genderPresentation: { type: SchemaType.STRING, description: "Visual gender presentation (e.g., 'Presents as masculine', 'Presents as feminine', 'Androgynous presentation').", nullable: true },
        disabilityVisibility: { type: SchemaType.STRING, description: "Visible signs of disability (e.g., 'Wheelchair user', 'Uses a white cane', 'None visible').", nullable: true },
      },
      required: ['ageGroup', 'ageBracket', 'genderPresentation', 'disabilityVisibility'],
    },
    emotionalState: {
      type: SchemaType.OBJECT,
      properties: {
        primaryEmotion: { type: SchemaType.STRING, description: "Primary inferred emotion (e.g., Calm, Happy, Sad, Angry, Afraid, Surprised, Neutral).", nullable: true },
        valence: { type: SchemaType.STRING, description: "Negative | Neutral | Positive.", nullable: true },
        notes: { type: SchemaType.STRING, description: "Brief neutral explanation from facial expression/body language.", nullable: true },
      },
      required: ['primaryEmotion', 'valence'],
    },
    injurySigns: {
      type: SchemaType.OBJECT,
      properties: {
        visual: { type: SchemaType.STRING, description: "Visible signs of injury (e.g., 'Cuts on face', 'Bruising on arm', 'None visible').", nullable: true },
        audible: { type: SchemaType.STRING, description: "Audible signs of injury or distress (e.g., 'Crying out', 'Moaning', 'None audible'). Based on visual cues of mouth if no audio.", nullable: true },
      },
      required: ['visual', 'audible'],
    },
  },
  required: ['demographics', 'emotionalState', 'injurySigns'],
};

module.exports = { ANALYSIS_PROMPT, ANALYSIS_SCHEMA };