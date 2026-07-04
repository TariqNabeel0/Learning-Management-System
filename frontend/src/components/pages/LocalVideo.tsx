import React, { useMemo, useState } from 'react';
import StylishVideoPlayer from '../StylishVideoPlayer';

const LocalVideo: React.FC = () => {
  const [fileName, setFileName] = useState<string>('sample.mp4');

  const videoSrc = useMemo(() => {
    if (!fileName) return '';
    // Served by local server started in backend at 127.0.0.1:8844
    return `http://127.0.0.1:8844/videos/${encodeURIComponent(fileName)}`;
  }, [fileName]);

  return (
    <div>
      <div className="mb-6">
        <h1 className="text-2xl font-bold text-gray-900">Play Local Video</h1>
        <p className="text-gray-600 mt-1">Place your file in the project's <code>videos</code> folder and enter its name below.</p>
      </div>

      <div className="bg-white rounded-lg shadow p-4 mb-6">
        <label className="block text-sm font-medium text-gray-700 mb-2">File name (e.g., sample.mp4 or movie.m3u8)</label>
        <div className="flex gap-2">
          <input
            type="text"
            value={fileName}
            onChange={(e) => setFileName(e.target.value)}
            className="flex-1 border border-gray-300 rounded px-3 py-2 focus:outline-none focus:ring-2 focus:ring-blue-500"
            placeholder="Enter file name in videos/"
          />
        </div>
        <p className="text-xs text-gray-500 mt-2">Examples: <code>sample.mp4</code>, <code>my-hls/master.m3u8</code></p>
      </div>

      {videoSrc && (
        <StylishVideoPlayer src={videoSrc} title={fileName} />
      )}
    </div>
  );
};

export default LocalVideo;


