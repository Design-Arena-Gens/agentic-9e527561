'use client';

import { useEffect, useMemo, useState } from 'react';
import { parseStory, StoryBeat } from '@/lib/story';
import { renderStoryFrames } from '@/lib/frames';
import { createNarratedSoundtrack } from '@/lib/audio';
import { generateVideo } from '@/lib/video';

const sampleStory = `Narrator: In the sleepy town of Luminous Hollow, lanterns glowed brighter than the sun once the clock struck midnight.
Lila: I can feel the moon humming tonight, Pip. Something magical is coming.
Pip: Then we'd better be ready, Lila. The Hollow is counting on us.
Narrator: Together, Lila and her firefly friend Pip followed the melody through twisting cobblestone streets.
Moon Spirit: Brave dreamers, your courage rekindles the fading moonlight. Dance, and the night will sing again.
Narrator: Their laughter and song stitched the stars back into the sky, and every lantern flickered with newfound wonder.`;

interface TimelineSegment {
  character: string;
  duration: number;
}

function useStoryBeats(story: string) {
  return useMemo(() => parseStory(story), [story]);
}

export default function HomePage() {
  const [story, setStory] = useState(sampleStory);
  const beats = useStoryBeats(story);
  const [status, setStatus] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [isGenerating, setIsGenerating] = useState(false);
  const [videoUrl, setVideoUrl] = useState<string | null>(null);
  const [downloadSize, setDownloadSize] = useState<number | null>(null);
  const [timeline, setTimeline] = useState<TimelineSegment[]>([]);
  const [progressPct, setProgressPct] = useState(0);

  useEffect(() => {
    setTimeline(beats.map((beat) => ({ character: beat.character, duration: beat.duration })));
  }, [beats]);

  const totalDuration = useMemo(
    () => timeline.reduce((acc, segment) => acc + segment.duration, 0),
    [timeline],
  );

  useEffect(() => {
    return () => {
      if (videoUrl) URL.revokeObjectURL(videoUrl);
    };
  }, [videoUrl]);

  const handleGenerate = async () => {
    setError(null);
    if (videoUrl) {
      URL.revokeObjectURL(videoUrl);
    }
    setVideoUrl(null);
    setStatus('Analysing story beats...');
    setProgressPct(5);
    setIsGenerating(true);

    try {
      const storyBeats = parseStory(story);
      if (!storyBeats.length) {
        throw new Error('Please add a story before generating.');
      }

      setStatus('Painting illustrated slides...');
      setProgressPct(25);
      const frames = await renderStoryFrames(storyBeats);

      setStatus('Sculpting narration and soundtrack...');
      setProgressPct(55);
      const audioResult = await createNarratedSoundtrack(storyBeats);

      setStatus('Encoding final video (this may take a minute)...');
      setProgressPct(85);
      const video = await generateVideo(frames, audioResult.wav, 'wav');

      const videoBytes = new Uint8Array(video.data);
      const blob = new Blob([videoBytes], { type: 'video/webm' });
      const url = URL.createObjectURL(blob);
      setVideoUrl(url);
      setDownloadSize(video.data.byteLength / (1024 * 1024));
      setStatus(`Video ready — total runtime ~${video.duration.toFixed(1)}s`);
      setProgressPct(100);
    } catch (err) {
      const message = err instanceof Error ? err.message : 'Something went wrong';
      setError(message);
      setStatus(null);
      setProgressPct(0);
    } finally {
      setIsGenerating(false);
    }
  };

  return (
    <main className="mx-auto flex min-h-screen w-full max-w-6xl flex-col gap-10 px-6 py-12">
      <header className="flex flex-col gap-4 text-center">
        <div className="mx-auto rounded-full border border-violet-500/40 bg-violet-500/10 px-4 py-2 text-sm uppercase tracking-[0.32em] text-violet-200">
          Storybook Studio
        </div>
        <h1 className="font-display text-4xl font-semibold leading-tight text-white md:text-6xl">
          Turn any story into a narrated video ready for YouTube
        </h1>
        <p className="mx-auto max-w-2xl text-lg text-slate-300">
          Paste a script, keep the characters, and let the studio illustrate scenes, perform text-to-speech narration, generate gentle background music, and assemble a full video package.
        </p>
      </header>

      <section className="grid gap-8 md:grid-cols-[minmax(0,1fr)_minmax(0,1fr)]">
        <div className="flex flex-col gap-6 rounded-3xl border border-white/5 bg-slate-900/70 p-6 shadow-2xl shadow-violet-900/20">
          <div className="flex items-center justify-between gap-4">
            <h2 className="font-display text-2xl font-semibold text-white">Story Input</h2>
            <span className="text-sm text-slate-400">{beats.length} scenes detected</span>
          </div>
          <textarea
            className="min-h-[360px] w-full rounded-2xl border border-white/10 bg-slate-950/80 px-4 py-3 text-base leading-relaxed text-white shadow-inner shadow-black/40 transition focus:border-violet-400"
            value={story}
            onChange={(event) => setStory(event.target.value)}
          />
          <button
            disabled={isGenerating}
            onClick={handleGenerate}
            className="inline-flex items-center justify-center gap-3 rounded-2xl bg-violet-500 px-6 py-3 font-semibold text-white shadow-lg shadow-violet-500/30 transition hover:bg-violet-400 disabled:cursor-not-allowed disabled:bg-slate-600"
          >
            {isGenerating ? 'Generating...' : 'Generate narrated video'}
          </button>
          {status && (
            <div className="flex flex-col gap-2 rounded-2xl border border-white/10 bg-black/40 p-4">
              <div className="text-sm uppercase tracking-[0.3em] text-violet-200">Pipeline</div>
              <div className="text-base text-white">{status}</div>
              <div className="h-2 w-full overflow-hidden rounded-full bg-white/10">
                <div
                  className="h-full rounded-full bg-violet-500 transition-all"
                  style={{ width: `${progressPct}%` }}
                />
              </div>
            </div>
          )}
          {error && (
            <div className="rounded-2xl border border-red-500/40 bg-red-500/10 p-4 text-sm text-red-200">
              {error}
            </div>
          )}
        </div>

        <div className="flex flex-col gap-6 rounded-3xl border border-white/5 bg-slate-900/50 p-6">
          <h2 className="font-display text-2xl font-semibold text-white">Production Timeline</h2>
          <div className="flex flex-col gap-4">
            {timeline.map((segment, index) => (
              <div key={`${segment.character}-${index}`} className="flex flex-col gap-2 rounded-2xl border border-white/10 bg-black/30 p-4">
                <div className="flex items-center justify-between">
                  <div className="text-base font-semibold text-white">{segment.character}</div>
                  <div className="text-sm text-slate-300">~{segment.duration.toFixed(1)}s</div>
                </div>
                <div className="h-2 w-full overflow-hidden rounded-full bg-white/10">
                  <div
                    className="h-full rounded-full bg-gradient-to-r from-violet-500 via-fuchsia-500 to-amber-400"
                    style={{ width: `${Math.min(100, (segment.duration / (totalDuration || 1)) * 100)}%` }}
                  />
                </div>
                <p className="text-sm leading-relaxed text-slate-300">
                  {beats[index]?.text}
                </p>
              </div>
            ))}
          </div>

          <div className="rounded-2xl border border-emerald-400/30 bg-emerald-500/10 p-4 text-sm text-emerald-100">
            Total runtime estimate: <strong className="font-semibold">~{totalDuration.toFixed(1)} seconds</strong>
          </div>

          {videoUrl ? (
            <div className="flex flex-col gap-4 rounded-2xl border border-white/10 bg-black/40 p-4">
              <div className="text-sm uppercase tracking-[0.3em] text-emerald-200">Preview</div>
              <video
                controls
                src={videoUrl}
                className="w-full rounded-xl border border-white/10 bg-black"
              />
              <a
                download="story-video.webm"
                href={videoUrl}
                className="inline-flex items-center justify-center gap-2 rounded-xl border border-emerald-400/50 bg-emerald-500/20 px-4 py-3 text-sm font-semibold text-emerald-100 transition hover:bg-emerald-400/30"
              >
                Download video ({downloadSize?.toFixed(2) ?? '0.00'} MB)
              </a>
            </div>
          ) : (
            <div className="rounded-2xl border border-white/10 bg-black/40 p-6 text-sm text-slate-300">
              The rendered video will appear here once generation completes. You can download it immediately and upload to YouTube.
            </div>
          )}
        </div>
      </section>

      <footer className="mt-auto text-center text-xs uppercase tracking-[0.3em] text-slate-500">
        Crafted by autonomous pipeline · Ready for Vercel deployment
      </footer>
    </main>
  );
}
