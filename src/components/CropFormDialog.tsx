import { useEffect } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import * as z from "zod";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from "@/components/ui/form";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { toast } from "sonner";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/hooks/useAuth";
import { useLanguage } from "@/contexts/LanguageContext";

const STATES = [
  "Andhra Pradesh",
  "Assam",
  "Bihar",
  "Gujarat",
  "Haryana",
  "Maharashtra",
  "Punjab",
  "Rajasthan",
  "Tamil Nadu",
  "Uttar Pradesh",
  "West Bengal",
] as const;

const CROPS = [
  "Arhar (Tur Dal)",
  "Bajra",
  "Barje",
  "Barley",
  "Chillies",
  "Coconut",
  "Cotton",
  "Groundnut",
  "Jowar",
  "Jower",
  "Maize",
  "Onion",
  "Potato",
  "Ragi",
  "Rice",
  "Soyabean",
  "Tomato",
  "Turmeric",
  "Wheat",
] as const;

const cropFormSchema = z.object({
  name: z.enum(CROPS, { required_error: "Please select a crop" }),
  stock_quintal: z.coerce.number().min(0.5, "Minimum stock is 0.5 quintal (50 kg)"),
  expected_price_per_quintal: z.coerce.number().min(1, "Price must be greater than 0"),
  min_sale_quantity_quintal: z.coerce.number().min(0.4, "Minimum is 0.4 quintal (40 kg)").optional(),
  location_state: z.enum(STATES, { required_error: "Please select a state" }),
  quality_grade: z.string().optional(),
  quality_notes: z.string().optional(),
});

type CropFormValues = z.infer<typeof cropFormSchema>;

interface CropFormDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  crop?: any;
  onSuccess: () => void;
}

const CropFormDialog = ({ open, onOpenChange, crop, onSuccess }: CropFormDialogProps) => {
  const { user } = useAuth();
  const { t } = useLanguage();
  const isEdit = !!crop;

  const form = useForm<CropFormValues>({
    resolver: zodResolver(cropFormSchema),
    defaultValues: {
      name: undefined,
      stock_quintal: 0.5,
      expected_price_per_quintal: 0,
      min_sale_quantity_quintal: 0.4,
      location_state: undefined,
      quality_grade: "",
      quality_notes: "",
    },
  });

  useEffect(() => {
    if (crop) {
      form.reset({
        name: crop.name,
        stock_quintal: crop.stock_quintal,
        expected_price_per_quintal: crop.expected_price_per_quintal,
        min_sale_quantity_quintal: crop.min_sale_quantity_quintal || 0.4,
        location_state: crop.location_state,
        quality_grade: crop.quality_details?.grade || "",
        quality_notes: crop.quality_details?.notes || "",
      });
    } else {
      form.reset({
        name: undefined,
        stock_quintal: 0.5,
        expected_price_per_quintal: 0,
        min_sale_quantity_quintal: 0.4,
        location_state: undefined,
        quality_grade: "",
        quality_notes: "",
      });
    }
  }, [crop, form]);

  const onSubmit = async (values: CropFormValues) => {
    if (!user) {
      toast.error(t('toast.mustBeLoggedIn'));
      return;
    }

    try {
      const quality_details: any = {};
      if (values.quality_grade) quality_details.grade = values.quality_grade;
      if (values.quality_notes) quality_details.notes = values.quality_notes;

      const cropData = {
        name: values.name,
        type: values.name, // Use name as type for consistency
        stock_quintal: values.stock_quintal,
        expected_price_per_quintal: values.expected_price_per_quintal,
        min_sale_quantity_quintal: values.min_sale_quantity_quintal || 0.4,
        location_state: values.location_state,
        quality_details: Object.keys(quality_details).length > 0 ? quality_details : null,
        farmer_id: user.id,
        status: 'active' as const,
      };

      if (isEdit) {
        const { error } = await supabase
          .from("crops")
          .update(cropData)
          .eq("id", crop.id);

        if (error) throw error;
        toast.success(t('toast.cropUpdated'));
      } else {
        const { error } = await supabase
          .from("crops")
          .insert([cropData]);

        if (error) throw error;
        toast.success(t('toast.cropListed'));
      }

      onSuccess();
      onOpenChange(false);
      form.reset();
    } catch (error: any) {
      console.error("Error saving crop:", error);
      toast.error(error.message || t('toast.failedToSave'));
    }
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-2xl bg-gradient-card rounded-2xl max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle className="text-2xl">
            {isEdit ? t('cropForm.editCrop') : t('cropForm.addNewCrop')}
          </DialogTitle>
          <DialogDescription>
            {isEdit ? t('cropForm.updateDetails') : t('cropForm.listNewCrop')}
          </DialogDescription>
        </DialogHeader>

        <Form {...form}>
          <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4">
            <FormField
              control={form.control}
              name="name"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>{t('cropForm.crop')} *</FormLabel>
                  <Select onValueChange={field.onChange} value={field.value}>
                    <FormControl>
                      <SelectTrigger>
                        <SelectValue placeholder={t('cropForm.selectCrop')} />
                      </SelectTrigger>
                    </FormControl>
                    <SelectContent className="max-h-[300px] bg-background">
                      {CROPS.map((crop) => (
                        <SelectItem key={crop} value={crop}>
                          {t(`crop.${crop}`)}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                  <FormMessage />
                </FormItem>
              )}
            />

            <div className="grid grid-cols-2 gap-4">
              <FormField
                control={form.control}
                name="stock_quintal"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>{t('cropForm.stock')}</FormLabel>
                    <FormControl>
                      <Input type="number" step="0.1" min="0.5" placeholder="Min 0.5" {...field} />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />

              <FormField
                control={form.control}
                name="expected_price_per_quintal"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>{t('cropForm.expectedPrice')}</FormLabel>
                    <FormControl>
                      <Input type="number" step="0.01" min="1" placeholder="2500" {...field} />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
            </div>

            <FormField
              control={form.control}
              name="min_sale_quantity_quintal"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>{t('cropForm.minSaleQty')}</FormLabel>
                  <FormControl>
                    <Input type="number" step="0.1" min="0.4" placeholder="0.4" {...field} />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />

            <FormField
              control={form.control}
              name="location_state"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>{t('cropForm.state')} *</FormLabel>
                  <Select onValueChange={field.onChange} value={field.value}>
                    <FormControl>
                      <SelectTrigger>
                        <SelectValue placeholder={t('cropForm.selectState')} />
                      </SelectTrigger>
                    </FormControl>
                    <SelectContent className="max-h-[300px] bg-background">
                      {STATES.map((state) => (
                        <SelectItem key={state} value={state}>
                          {t(`state.${state}`)}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                  <FormMessage />
                </FormItem>
              )}
            />

            <FormField
              control={form.control}
              name="quality_grade"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>{t('cropForm.qualityGrade')}</FormLabel>
                  <FormControl>
                    <Input placeholder={t('cropForm.qualityGradePlaceholder')} {...field} />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />

            <FormField
              control={form.control}
              name="quality_notes"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>{t('cropForm.qualityNotes')}</FormLabel>
                  <FormControl>
                    <Textarea 
                      placeholder={t('cropForm.qualityNotesPlaceholder')} 
                      className="resize-none" 
                      rows={3}
                      {...field} 
                    />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />

            <div className="flex gap-3 pt-4">
              <Button
                type="button"
                variant="outline"
                onClick={() => onOpenChange(false)}
                className="flex-1 rounded-full"
              >
                {t('farmer.cancel')}
              </Button>
              <Button
                type="submit"
                className="flex-1 rounded-full bg-primary hover:bg-primary-dark"
                disabled={form.formState.isSubmitting}
              >
                {form.formState.isSubmitting ? t('cropForm.saving') : isEdit ? t('cropForm.updateCrop') : t('cropForm.addCrop')}
              </Button>
            </div>
          </form>
        </Form>
      </DialogContent>
    </Dialog>
  );
};

export default CropFormDialog;
