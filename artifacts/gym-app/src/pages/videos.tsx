import React from 'react';
import { Link } from 'wouter';
import { useListVideos, useGetClientFeed, useDeleteVideo, getListVideosQueryKey } from '@workspace/api-client-react';
import { useAuth } from '@/contexts/AuthContext';
import { Video, Clock, Trash2, Loader2, Play, PlusSquare } from 'lucide-react';
import { motion } from 'framer-motion';
import { useToast } from '@/hooks/use-toast';
import { useQueryClient } from '@tanstack/react-query';

export default function Videos() {
  const { isTrainer, isClient } = useAuth();

  return (
    <div className="flex flex-col w-full pb-2">
      <div className="px-4 pt-5 pb-3 flex items-center justify-between">
        <div>
          <p className="text-xs text-muted-foreground uppercase tracking-wider font-medium">
            {isTrainer ? 'My Content' : 'Your Feed'}
          </p>
          <h1 className="text-2xl font-black uppercase tracking-tight mt-0.5">
            {isTrainer ? 'My Videos' : 'Workout Feed'}
          </h1>
        </div>
        {isTrainer && (
          <Link href="/videos/upload">
            <div
              className="flex items-center gap-1.5 px-3 py-2 rounded-2xl text-xs font-bold uppercase tracking-wide"
              style={{ background: 'rgba(173,255,47,0.12)', color: 'hsl(73 100% 50%)', border: '1px solid rgba(173,255,47,0.2)' }}
            >
              <PlusSquare size={14} />
              Upload
            </div>
          </Link>
        )}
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
    if (confirm('Delete this video?')) {
      deleteVideo.mutate(
        { videoId: id },
        {
          onSuccess: () => {
            toast({ title: 'Video deleted' });
            queryClient.invalidateQueries({ queryKey: getListVideosQueryKey() });
          },
          onError: () => {
            toast({ title: 'Failed to delete', variant: 'destructive' });
          }
        }
      );
    }
  };

  if (isLoading) {
    return (
      <div className="flex justify-center py-16">
        <Loader2 className="w-7 h-7 animate-spin text-primary" />
      </div>
    );
  }

  if (!videos || videos.length === 0) {
    return (
      <div className="px-4">
        <div
          className="flex flex-col items-center justify-center py-16 rounded-3xl"
          style={{ background: 'rgba(255,255,255,0.03)', border: '1px solid rgba(255,255,255,0.07)' }}
        >
          <Video size={32} className="mb-3 opacity-30" />
          <p className="text-sm font-bold uppercase tracking-wide">No videos yet</p>
          <p className="text-xs text-muted-foreground mt-1 mb-4">Upload your first workout</p>
          <Link href="/videos/upload">
            <button
              className="px-6 py-2.5 rounded-2xl text-xs font-bold uppercase tracking-wide text-primary-foreground"
              style={{ background: 'hsl(73 100% 50%)' }}
            >
              Upload Now
            </button>
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="px-4 space-y-3">
      {videos.map((video, idx) => (
        <motion.div
          key={video.id}
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: idx * 0.07 }}
        >
          <div
            className="rounded-3xl overflow-hidden"
            style={{ background: 'rgba(255,255,255,0.04)', border: '1px solid rgba(255,255,255,0.07)' }}
          >
            {/* Thumbnail */}
            <div className="relative aspect-video bg-neutral-900">
              {video.thumbnailUrl ? (
                <img src={video.thumbnailUrl} alt={video.title} className="w-full h-full object-cover" />
              ) : (
                <div className="absolute inset-0 flex items-center justify-center">
                  <Video className="h-10 w-10 text-white/15" />
                </div>
              )}
              <div className="absolute inset-0 bg-black/30" />
              {/* Duration pill */}
              <div
                className="absolute bottom-2 right-2 flex items-center gap-1 px-2 py-1 rounded-lg text-[10px] font-mono font-bold"
                style={{ background: 'rgba(0,0,0,0.75)', backdropFilter: 'blur(8px)' }}
              >
                <Clock size={9} style={{ color: 'hsl(73 100% 50%)' }} />
                {video.duration || '10:00'}
              </div>
              {/* Delete button */}
              <button
                onClick={() => handleDelete(video.id)}
                disabled={deleteVideo.isPending}
                className="absolute top-2 right-2 w-8 h-8 rounded-xl flex items-center justify-center"
                style={{ background: 'rgba(239,68,68,0.85)', backdropFilter: 'blur(8px)' }}
              >
                <Trash2 size={14} className="text-white" />
              </button>
            </div>
            {/* Info */}
            <div className="px-4 py-3">
              <div
                className="inline-block px-2 py-0.5 rounded-full text-[10px] font-bold uppercase tracking-wide mb-1.5"
                style={{ background: 'rgba(173,255,47,0.1)', color: 'hsl(73 100% 50%)' }}
              >
                {video.category || 'Workout'}
              </div>
              <p className="text-sm font-bold leading-tight line-clamp-2">{video.title}</p>
              <p className="text-xs text-muted-foreground mt-1 line-clamp-1">{video.description}</p>
            </div>
          </div>
        </motion.div>
      ))}
    </div>
  );
}

function ClientVideoFeed() {
  const { data: videos, isLoading } = useGetClientFeed();

  if (isLoading) {
    return (
      <div className="flex justify-center py-16">
        <Loader2 className="w-7 h-7 animate-spin text-primary" />
      </div>
    );
  }

  if (!videos || videos.length === 0) {
    return (
      <div className="px-4">
        <div
          className="flex flex-col items-center justify-center py-16 rounded-3xl"
          style={{ background: 'rgba(255,255,255,0.03)', border: '1px solid rgba(255,255,255,0.07)' }}
        >
          <Video size={32} className="mb-3 opacity-30" />
          <p className="text-sm font-bold uppercase tracking-wide">Feed is empty</p>
          <p className="text-xs text-muted-foreground mt-1 mb-4">Subscribe to coaches to see their workouts</p>
          <Link href="/trainers">
            <button
              className="px-6 py-2.5 rounded-2xl text-xs font-bold uppercase tracking-wide text-primary-foreground"
              style={{ background: 'hsl(73 100% 50%)' }}
            >
              Browse Coaches
            </button>
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="px-4 space-y-4">
      {videos.map((video, idx) => (
        <motion.div
          key={video.id}
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: idx * 0.07 }}
        >
          <div
            className="rounded-3xl overflow-hidden"
            style={{ background: 'rgba(255,255,255,0.04)', border: '1px solid rgba(255,255,255,0.07)' }}
          >
            {/* Thumbnail with play overlay */}
            <div className="relative aspect-video bg-neutral-900 group cursor-pointer">
              {video.thumbnailUrl ? (
                <img src={video.thumbnailUrl} alt={video.title} className="w-full h-full object-cover" />
              ) : (
                <div className="absolute inset-0 flex items-center justify-center">
                  <Video className="h-10 w-10 text-white/15" />
                </div>
              )}
              <div className="absolute inset-0 bg-black/40" />

              {/* Play button */}
              <div className="absolute inset-0 flex items-center justify-center">
                <div
                  className="w-14 h-14 rounded-full flex items-center justify-center shadow-lg"
                  style={{ background: 'hsl(73 100% 50%)' }}
                >
                  <Play size={22} fill="hsl(240 10% 4%)" className="ml-1" style={{ color: 'hsl(240 10% 4%)' }} />
                </div>
              </div>

              {/* Trainer chip */}
              <div
                className="absolute top-3 left-3 px-3 py-1 rounded-full text-[10px] font-bold"
                style={{ background: 'rgba(0,0,0,0.65)', backdropFilter: 'blur(8px)', border: '1px solid rgba(255,255,255,0.12)' }}
              >
                {video.trainerName}
              </div>

              {/* Duration */}
              <div
                className="absolute bottom-3 right-3 flex items-center gap-1 px-2 py-1 rounded-lg text-[10px] font-mono font-bold"
                style={{ background: 'rgba(0,0,0,0.75)', backdropFilter: 'blur(8px)' }}
              >
                <Clock size={9} style={{ color: 'hsl(73 100% 50%)' }} />
                {video.duration || '10:00'}
              </div>
            </div>

            {/* Info */}
            <div className="px-4 py-3">
              <div className="flex items-start justify-between gap-2">
                <div className="flex-1 min-w-0">
                  <div
                    className="inline-block px-2 py-0.5 rounded-full text-[10px] font-bold uppercase tracking-wide mb-1.5"
                    style={{ background: 'rgba(173,255,47,0.1)', color: 'hsl(73 100% 50%)' }}
                  >
                    {video.category || 'Workout'}
                  </div>
                  <p className="text-sm font-bold leading-tight line-clamp-2">{video.title}</p>
                  <p className="text-xs text-muted-foreground mt-1 line-clamp-1">{video.description}</p>
                </div>
              </div>
              <div className="flex items-center justify-between mt-3 pt-3" style={{ borderTop: '1px solid rgba(255,255,255,0.06)' }}>
                <span className="text-[10px] text-muted-foreground">
                  {new Date(video.createdAt).toLocaleDateString('en-IN', { day: 'numeric', month: 'short' })}
                </span>
                <button
                  className="px-4 py-1.5 rounded-full text-[11px] font-bold uppercase tracking-wide"
                  style={{ background: 'rgba(173,255,47,0.12)', color: 'hsl(73 100% 50%)', border: '1px solid rgba(173,255,47,0.2)' }}
                >
                  Watch Now
                </button>
              </div>
            </div>
          </div>
        </motion.div>
      ))}
    </div>
  );
}
