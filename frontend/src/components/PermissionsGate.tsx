import React from 'react';

interface PermissionsGateProps {
  hasStream: boolean;
  error: string | null;
  onRequest: () => void;
  children: React.ReactNode;
}

const CameraIcon = () => (
    <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor" className="w-12 h-12 text-gray-500">
        <path strokeLinecap="round" strokeLinejoin="round" d="M6.827 6.175A2.31 2.31 0 0 1 5.186 7.23c-.38.054-.757.112-1.134.175C2.999 7.58 2.25 8.507 2.25 9.574V18a2.25 2.25 0 0 0 2.25 2.25h15A2.25 2.25 0 0 0 21.75 18V9.574c0-1.067-.75-1.994-1.802-2.169a47.865 47.865 0 0 0-1.134-.175 2.31 2.31 0 0 1-1.64-1.055l-.822-1.316a2.192 2.192 0 0 0-1.736-1.039 48.776 48.776 0 0 0-5.232 0 2.192 2.192 0 0 0-1.736 1.039l-.821 1.316Z" />
        <path strokeLinecap="round" strokeLinejoin="round" d="M16.5 12.75a4.5 4.5 0 1 1-9 0 4.5 4.5 0 0 1 9 0ZM18.75 10.5h.008v.008h-.008V10.5Z" />
    </svg>
);

const PermissionErrorDisplay: React.FC<{ error: string }> = ({ error }) => {
    return (
        <div className="w-full max-w-md">
            <p className="mt-2 text-red-400">Could not access webcam.</p>
            <div className="mt-4 text-left text-sm text-gray-400 bg-gray-800 p-4 rounded-lg border border-gray-700">
                <p className="font-semibold text-gray-200 mb-2">Reason:</p>
                <p className="mb-3 p-2 bg-red-900/20 text-red-300 rounded-md">"{error}"</p>
                <p className="font-semibold text-gray-200 mb-2">Troubleshooting Steps:</p>
                <ul className="list-disc list-inside space-y-2">
                    {error.includes('Permission denied') && 
                        <li>Go to your browser's address bar, click the lock icon (🔒), and ensure Camera is set to "Allow" for this site. You may need to reload the page.</li>
                    }
                    {error.includes('not available') || error.includes('iframe') ? (
                        <>
                            <li>Ensure the application is running on <strong>localhost</strong> or a secure (<strong>https://</strong>) domain.</li>
                            <li>If this app is embedded in another page (like Colab or a web IDE), the parent frame needs the attribute <code>allow="camera"</code>.</li>
                        </>
                    ) : (
                        <li>Check your <strong>operating system's privacy settings</strong> (e.g., System Preferences on macOS, Privacy settings on Windows) to ensure your browser has permission to access the camera.</li>
                    )}
                    {error.includes('No camera found') &&
                        <li>Make sure your webcam is properly connected and not disabled in your system settings.</li>
                    }
                    {error.includes('in use') &&
                        <li>Close any other applications or browser tabs that might be using the webcam.</li>
                    }
                </ul>
            </div>
        </div>
    )
}

export const PermissionsGate: React.FC<PermissionsGateProps> = ({ hasStream, error, onRequest, children }) => {
  if (hasStream) {
    return <>{children}</>;
  }

  return (
    <div className="flex flex-col items-center justify-center h-full p-8 text-center bg-gray-900">
      <CameraIcon />
      <h2 className="mt-4 text-xl font-semibold text-gray-200">Webcam Access Required</h2>
      {error ? (
        <PermissionErrorDisplay error={error} />
      ) : (
        <>
          <p className="mt-2 text-gray-400">This application needs access to your webcam to analyze the video feed.</p>
          <p className="mt-1 text-xs text-gray-500">Attempting to start webcam automatically...</p>
          <button
            onClick={onRequest}
            className="mt-6 bg-indigo-600 text-white font-semibold py-2 px-4 rounded-lg shadow-md hover:bg-indigo-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-offset-gray-900 focus:ring-indigo-500 transition-colors"
          >
            Retry Granting Permission
          </button>
        </>
      )}
    </div>
  );
};

