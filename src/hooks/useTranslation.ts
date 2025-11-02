import { supabase } from "@/integrations/supabase/client";

export const useTranslation = () => {
  const translateText = async (text: string, sourceLang: string, targetLang: string): Promise<string> => {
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
        return text; // Return original text if translation fails
      }

      return data.translatedText;
    } catch (error) {
      console.error('Translation error:', error);
      return text; // Return original text if translation fails
    }
  };

  return { translateText };
};
