import React from 'react';
import FileUpload from './components/FileUpload.jsx';

function App() {
  const handleUpload = async (files) => {
    // Replace with your actual upload logic
    console.log('Uploading files:', files);
    // Example using fetch:
    // const formData = new FormData();
    // files.forEach(file => formData.append('files', file));
    // const response = await fetch('/api/upload', {
    //   method: 'POST',
    //   body: formData
    // });
    // return response.json();
  };

  return (
    <div>
      <h1>File Upload Demo</h1>
      <FileUpload 
        // allowedTypes={['image/jpeg', 'image/png']}
        maxSize={10 * 1024 * 1024} // 10MB
        multiple={true}
        onUpload={handleUpload}
      />
    </div>
  );
}

export default App;