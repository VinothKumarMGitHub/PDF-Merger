
/**
 * Merges an array of PDF files.
 *
 * NOTE: This is a MOCK function simulating a backend service.
 * In a real-world application, this function would use `fetch` to send
 * the files to a server-side endpoint for actual merging.
 *
 * @param files An array of File objects to be merged.
 * @returns A Promise that resolves with a Blob of the merged PDF.
 */
export const mergePdfs = async (files: File[]): Promise<Blob> => {
  console.log('Starting mock PDF merge for:', files.map(f => f.name));

  // In a real application, you would use FormData to send files to the backend:
  /*
  const formData = new FormData();
  files.forEach(file => {
    formData.append('files[]', file);
  });

  try {
    const response = await fetch('/api/merge', {
      method: 'POST',
      body: formData,
    });

    if (!response.ok) {
      const errorData = await response.json();
      throw new Error(errorData.error || 'Failed to merge PDFs');
    }

    const blob = await response.blob();
    return blob;
  } catch (error) {
    console.error('API Error:', error);
    throw new Error('An error occurred while communicating with the server.');
  }
  */

  // Simulate network delay for the mock service
  await new Promise(resolve => setTimeout(resolve, 2000));

  // Simulate an error condition (uncomment to test error handling)
  // if (files.some(f => f.name.includes("error"))) {
  //   throw new Error('Mock API error: One of the files caused a failure.');
  // }

  // Simulate a successful merge by creating a simple text file blob
  // that pretends to be a PDF. A real backend would return an actual PDF blob.
  const fakePdfContent = `This is a mock merged PDF containing the following files in order:\n\n${files.map((f, i) => `${i + 1}. ${f.name}`).join('\n')}`;
  const blob = new Blob([fakePdfContent], { type: 'application/pdf' });

  console.log('Mock merge successful.');
  return blob;
};
