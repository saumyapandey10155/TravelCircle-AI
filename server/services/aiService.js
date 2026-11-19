const ai = require("../config/gemini");

const MODELS = [
    "gemini-3.8-flash",
    "gemini-3.7-flash",
    "gemini-3.6-flash",
    "gemini-3.5-flash"
];


const generateAIContent = async (prompt, config = {}) => {

    let lastError = null;

    for (const model of MODELS) {

        try {

            console.log(`Trying Gemini model: ${model}`);

            const response = await ai.models.generateContent({
                model: model,
                contents: prompt,
                config: config
            });

            console.log(`Gemini success with: ${model}`);

            return {
                text: response.text,
                model: model
            };

        } catch (error) {

            lastError = error;

            console.error(
                `Gemini ${model} failed:`,
                error.message
            );

            continue;
        }
    }

    throw lastError;
};


module.exports = {
    generateAIContent
};