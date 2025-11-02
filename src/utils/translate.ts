import { supabase } from "@/integrations/supabase/client";

/**
 * Translates text using LibreTranslate API with caching
 * @param text - Text to translate
 * @param sourceLang - Source language code (e.g., 'en', 'hi')
 * @param targetLang - Target language code (e.g., 'en', 'hi')
 * @returns Translated text
 */
export async function translateText(
  text: string,
  sourceLang: string,
  targetLang: string
): Promise<string> {
  try {
    const { data, error } = await supabase.functions.invoke('translate-text', {
      body: {
        text,
        sourceLang,
        targetLang
      }
    });

    if (error) {
      console.error('Translation error:', error);
      return text; // Return original text on error
    }

    return (data?.translatedText as string) ?? text;
  } catch (error) {
    console.error('Translation failed:', error);
    return text; // Return original text on error
  }
}

/**
 * Translates a user's name from Hindi to English
 * @param hindiName - Name in Hindi script
 * @returns Transliterated name in English
 */
export async function translateNameToEnglish(hindiName: string): Promise<string> {
  return translateText(hindiName, 'hi', 'en');
}

/**
 * Translates a name from English to Hindi
 * @param englishName - Name in English
 * @returns Translated name in Hindi
 */
export async function translateNameToHindi(englishName: string): Promise<string> {
  return translateText(englishName, 'en', 'hi');
}
