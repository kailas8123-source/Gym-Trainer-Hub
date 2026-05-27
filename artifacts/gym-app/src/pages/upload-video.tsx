import React from 'react';
import { useLocation } from 'wouter';
import { useCreateVideo, getListVideosQueryKey, getGetTrainerStatsQueryKey } from '@workspace/api-client-react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import * as z from 'zod';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from "@/components/ui/form";
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { useToast } from '@/hooks/use-toast';
import { useQueryClient } from '@tanstack/react-query';
import { Video, Loader2 } from 'lucide-react';
import { motion } from 'framer-motion';

const formSchema = z.object({
  title: z.string().min(3, 'Title must be at least 3 characters'),
  description: z.string().optional(),
  videoUrl: z.string().url('Must be a valid URL'),
  thumbnailUrl: z.string().url('Must be a valid URL').optional().or(z.literal('')),
  category: z.string().min(1, 'Category is required'),
  duration: z.string().regex(/^\d{1,2}:\d{2}$/, 'Duration must be in MM:SS format').optional().or(z.literal('')),
});

export default function UploadVideo() {
  const [, setLocation] = useLocation();
  const createVideo = useCreateVideo();
  const { toast } = useToast();
  const queryClient = useQueryClient();

  const form = useForm<z.infer<typeof formSchema>>({
    resolver: zodResolver(formSchema),
    defaultValues: {
      title: '',
      description: '',
      videoUrl: '',
      thumbnailUrl: '',
      category: 'Strength',
      duration: '',
    },
  });

  const onSubmit = (values: z.infer<typeof formSchema>) => {
    createVideo.mutate(
      { data: values },
      {
        onSuccess: () => {
          toast({ title: 'Video uploaded successfully!' });
          queryClient.invalidateQueries({ queryKey: getListVideosQueryKey() });
          queryClient.invalidateQueries({ queryKey: getGetTrainerStatsQueryKey() });
          setLocation('/videos');
        },
        onError: (err: any) => {
          toast({ title: 'Upload failed', description: err.message, variant: 'destructive' });
        }
      }
    );
  };

  return (
    <div className="container mx-auto p-4 py-8 max-w-3xl">
      <div className="mb-8">
        <h1 className="text-4xl font-black uppercase tracking-tight">Upload Workout</h1>
        <p className="text-muted-foreground mt-1">Add new content to your training library</p>
      </div>

      <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }}>
        <Card className="glass-panel border-none">
          <CardHeader className="bg-black/20 border-b border-white/5 pb-6">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-lg bg-primary/20 flex items-center justify-center text-primary">
                <Video className="w-5 h-5" />
              </div>
              <CardTitle className="text-xl font-bold uppercase tracking-wide">Video Details</CardTitle>
            </div>
          </CardHeader>
          <CardContent className="p-6">
            <Form {...form}>
              <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-6">
                <FormField
                  control={form.control}
                  name="title"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel className="uppercase text-xs font-bold tracking-wider text-muted-foreground">Video Title</FormLabel>
                      <FormControl>
                        <Input placeholder="e.g. Full Body HIIT Blast" className="bg-black/50 border-white/10 h-12 focus-visible:ring-primary" {...field} />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />

                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  <FormField
                    control={form.control}
                    name="category"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel className="uppercase text-xs font-bold tracking-wider text-muted-foreground">Category</FormLabel>
                        <Select onValueChange={field.onChange} defaultValue={field.value}>
                          <FormControl>
                            <SelectTrigger className="bg-black/50 border-white/10 h-12 focus-visible:ring-primary">
                              <SelectValue placeholder="Select a category" />
                            </SelectTrigger>
                          </FormControl>
                          <SelectContent className="glass-panel border-white/10">
                            <SelectItem value="Strength">Strength</SelectItem>
                            <SelectItem value="Cardio">Cardio</SelectItem>
                            <SelectItem value="HIIT">HIIT</SelectItem>
                            <SelectItem value="Yoga">Yoga</SelectItem>
                            <SelectItem value="Mobility">Mobility</SelectItem>
                          </SelectContent>
                        </Select>
                        <FormMessage />
                      </FormItem>
                    )}
                  />

                  <FormField
                    control={form.control}
                    name="duration"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel className="uppercase text-xs font-bold tracking-wider text-muted-foreground">Duration (MM:SS)</FormLabel>
                        <FormControl>
                          <Input placeholder="e.g. 45:00" className="bg-black/50 border-white/10 h-12 focus-visible:ring-primary" {...field} />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                </div>

                <FormField
                  control={form.control}
                  name="videoUrl"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel className="uppercase text-xs font-bold tracking-wider text-muted-foreground">Video URL</FormLabel>
                      <FormControl>
                        <Input placeholder="https://..." className="bg-black/50 border-white/10 h-12 focus-visible:ring-primary" {...field} />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />

                <FormField
                  control={form.control}
                  name="thumbnailUrl"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel className="uppercase text-xs font-bold tracking-wider text-muted-foreground">Thumbnail URL (Optional)</FormLabel>
                      <FormControl>
                        <Input placeholder="https://..." className="bg-black/50 border-white/10 h-12 focus-visible:ring-primary" {...field} />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />

                <FormField
                  control={form.control}
                  name="description"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel className="uppercase text-xs font-bold tracking-wider text-muted-foreground">Description</FormLabel>
                      <FormControl>
                        <Textarea 
                          placeholder="Describe the workout..." 
                          className="bg-black/50 border-white/10 min-h-[120px] focus-visible:ring-primary resize-none" 
                          {...field} 
                        />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />

                <div className="pt-4 border-t border-white/10 flex justify-end">
                  <Button 
                    type="submit" 
                    className="h-12 px-8 bg-primary text-primary-foreground font-bold uppercase tracking-wide hover:bg-primary/90"
                    disabled={createVideo.isPending}
                  >
                    {createVideo.isPending ? <Loader2 className="animate-spin mr-2 h-5 w-5" /> : null}
                    Publish Workout
                  </Button>
                </div>
              </form>
            </Form>
          </CardContent>
        </Card>
      </motion.div>
    </div>
  );
}
