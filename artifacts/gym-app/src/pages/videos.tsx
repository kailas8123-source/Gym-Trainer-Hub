import React from 'react';
import { useListVideos, useGetClientFeed, useDeleteVideo, getListVideosQueryKey } from '@workspace/api-client-react';
import { useAuth } from '@/contexts/AuthContext';
import { Card, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Video, Clock, Trash2, Loader2, Play } from 'lucide-react';
import { motion } from 'framer-motion';
import { useToast } from '@/hooks/use-toast';
import { useQueryClient } from '@tanstack/react-query';

export default function Videos() {
  const { isTrainer, isClient } = useAuth();

  return (
    <div className="container mx-auto p-4 py-8 space-y-8">
      <div>
        <h1 className="text-4xl font-black uppercase tracking-tight">
          {isTrainer ? 'My Videos' : 'Your Feed'}
        </h1>
        <p className="text-muted-foreground mt-1">
          {isTrainer ? 'Manage your uploaded workout content' : 'Latest workouts from your subscribed coaches'}
        </p>
      </div>

      {isTrainer ? <TrainerVideoList /> : <ClientVideoFeed />}
    </div>
  );
}

function TrainerVideoList() {
  const { data: videos, isLoading } = useListVideos();
  const deleteVideo = useDeleteVideo();
  const queryClient = useQueryClient();
  const { toast } = useToast();

  const handleDelete = (id: string) => {
    if (confirm('Are you sure you want to delete this video?')) {
      deleteVideo.mutate(
        { videoId: id },
        {
          onSuccess: () => {
            toast({ title: 'Video deleted successfully' });
            queryClient.invalidateQueries({ queryKey: getListVideosQueryKey() });
          },
          onError: () => {
            toast({ title: 'Failed to delete video', variant: 'destructive' });
          }
        }
      );
    }
  };

  if (isLoading) {
    return <div className="flex justify-center p-12"><Loader2 className="w-8 h-8 animate-spin text-primary" /></div>;
  }

  if (!videos || videos.length === 0) {
    return (
      <div className="glass-panel rounded-2xl p-12 text-center border-white/5">
        <Video className="mx-auto h-12 w-12 text-muted-foreground opacity-50 mb-4" />
        <h3 className="text-xl font-bold uppercase tracking-wide">No videos yet</h3>
        <p className="text-muted-foreground mt-2 mb-6">Start uploading workouts for your subscribers.</p>
      </div>
    );
  }

  return (
    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
      {videos.map((video, idx) => (
        <motion.div key={video.id} initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: idx * 0.1 }}>
          <Card className="glass-card overflow-hidden border-white/5 group h-full flex flex-col">
            <div className="aspect-video relative bg-neutral-900 overflow-hidden">
              {video.thumbnailUrl ? (
                <div className="absolute inset-0 bg-cover bg-center transition-transform duration-700 group-hover:scale-105" style={{ backgroundImage: `url(${video.thumbnailUrl})` }} />
              ) : (
                <div className="absolute inset-0 flex items-center justify-center">
                  <Video className="h-12 w-12 text-white/20" />
                </div>
              )}
              <div className="absolute inset-0 bg-black/40" />
              
              <div className="absolute bottom-3 right-3 bg-black/80 backdrop-blur-md px-2 py-1 rounded text-xs font-mono font-bold flex items-center gap-1 border border-white/10">
                <Clock className="w-3 h-3 text-primary" /> {video.duration || '10:00'}
              </div>
              
              <Button 
                variant="destructive" 
                size="icon" 
                className="absolute top-3 right-3 opacity-0 group-hover:opacity-100 transition-opacity"
                onClick={() => handleDelete(video.id)}
                disabled={deleteVideo.isPending}
              >
                <Trash2 className="w-4 h-4" />
              </Button>
            </div>
            <CardContent className="p-5 flex-1 flex flex-col">
              <div className="text-xs text-primary font-bold uppercase tracking-wider mb-2">{video.category || 'Workout'}</div>
              <h3 className="font-bold text-lg leading-tight mb-2 line-clamp-2">{video.title}</h3>
              <p className="text-sm text-muted-foreground line-clamp-2 mt-auto">{video.description}</p>
            </CardContent>
          </Card>
        </motion.div>
      ))}
    </div>
  );
}

function ClientVideoFeed() {
  const { data: videos, isLoading } = useGetClientFeed();

  if (isLoading) {
    return <div className="flex justify-center p-12"><Loader2 className="w-8 h-8 animate-spin text-primary" /></div>;
  }

  if (!videos || videos.length === 0) {
    return (
      <div className="glass-panel rounded-2xl p-12 text-center border-white/5">
        <Video className="mx-auto h-12 w-12 text-muted-foreground opacity-50 mb-4" />
        <h3 className="text-xl font-bold uppercase tracking-wide">Your feed is empty</h3>
        <p className="text-muted-foreground mt-2 mb-6">Subscribe to trainers to see their workout videos here.</p>
      </div>
    );
  }

  return (
    <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-8">
      {videos.map((video, idx) => (
        <motion.div key={video.id} initial={{ opacity: 0, scale: 0.95 }} animate={{ opacity: 1, scale: 1 }} transition={{ delay: idx * 0.1 }}>
          <Card className="glass-card overflow-hidden border-white/5 group">
            <div className="relative aspect-[16/9] bg-black cursor-pointer overflow-hidden">
              {video.thumbnailUrl ? (
                <div className="absolute inset-0 bg-cover bg-center opacity-60 group-hover:scale-105 transition-transform duration-700" style={{ backgroundImage: `url(${video.thumbnailUrl})` }} />
              ) : (
                <div className="absolute inset-0 flex items-center justify-center opacity-60 group-hover:scale-105 transition-transform duration-700 bg-neutral-900">
                  <Video className="h-16 w-16 text-white/10" />
                </div>
              )}
              
              <div className="absolute inset-0 flex items-center justify-center">
                <div className="w-16 h-16 rounded-full bg-primary/90 text-primary-foreground flex items-center justify-center opacity-0 group-hover:opacity-100 scale-50 group-hover:scale-100 transition-all duration-300 shadow-lg shadow-primary/20">
                  <Play className="w-8 h-8 ml-1" />
                </div>
              </div>
              
              <div className="absolute top-4 left-4 inline-block px-3 py-1 bg-black/60 backdrop-blur-md border border-white/10 rounded-full text-xs font-semibold tracking-wider text-white">
                {video.trainerName}
              </div>
              
              <div className="absolute bottom-4 right-4 bg-black/80 backdrop-blur-md px-2 py-1 rounded text-xs font-mono font-bold flex items-center gap-1 border border-white/10">
                <Clock className="w-3 h-3 text-primary" /> {video.duration || '10:00'}
              </div>
            </div>
            
            <CardContent className="p-6">
              <div className="text-xs text-primary font-bold uppercase tracking-wider mb-3">{video.category || 'Workout'}</div>
              <h3 className="font-bold text-xl leading-tight mb-3 line-clamp-2">{video.title}</h3>
              <p className="text-sm text-muted-foreground line-clamp-2 leading-relaxed">{video.description}</p>
              
              <div className="mt-6 pt-4 border-t border-white/10 flex items-center justify-between text-xs text-neutral-400">
                <span>{new Date(video.createdAt).toLocaleDateString()}</span>
                <Button variant="ghost" size="sm" className="h-8 text-primary hover:text-primary hover:bg-primary/10 uppercase font-bold tracking-wider text-xs">
                  Watch Now
                </Button>
              </div>
            </CardContent>
          </Card>
        </motion.div>
      ))}
    </div>
  );
}
