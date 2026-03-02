import React, { useState } from 'react';
import { PdfViewer } from '@components/common/PdfViewer';
import { SpecialZoomLevel } from '@react-pdf-viewer/core';
import type { DocumentLoadEvent, PageChangeEvent, ZoomEvent } from '@react-pdf-viewer/core';

/**
 * Example component demonstrating PdfViewer usage
 */
export const PdfViewerExample: React.FC = () => {
  const [currentPage, setCurrentPage] = useState(1);
  const [totalPages, setTotalPages] = useState(0);
  const [zoomLevel, setZoomLevel] = useState(100);

  // Example PDF URL (you can replace with your own)
  const samplePdfUrl = 'src/assets/images/c4611_sample_explain.pdf';

  const handleDocumentLoad = (event: DocumentLoadEvent) => {
    console.log('Document loaded:', event.doc.numPages, 'pages');
    setTotalPages(event.doc.numPages);
  };

  const handlePageChange = (event: PageChangeEvent) => {
    console.log('Page changed to:', event.currentPage + 1);
    setCurrentPage(event.currentPage + 1);
  };

  const handleZoomChange = (event: ZoomEvent) => {
    console.log('Zoom changed to:', Math.round(event.scale * 100) + '%');
    setZoomLevel(Math.round(event.scale * 100));
  };

  const handlePrint = () => {
    console.log('Print triggered');
  };

  const handleDownload = () => {
    console.log('Download triggered');
  };

  const handleReady = () => {
    console.log('PDF Viewer is ready');
  };

  return (
    <div style={{ padding: '20px' }}>
      <h1>PDF Viewer Example</h1>
      
      {/* Status Bar */}
      <div style={{ 
        marginBottom: '16px', 
        padding: '12px', 
        backgroundColor: '#f3f4f6', 
        borderRadius: '8px',
        display: 'flex',
        gap: '24px'
      }}>
        <span>Page: {currentPage} / {totalPages}</span>
        <span>Zoom: {zoomLevel}%</span>
      </div>

      {/* Basic Usage */}
      <h2>Basic Usage</h2>
      <div style={{ height: '600px', marginBottom: '40px' }}>
        <PdfViewer
          fileUrl={samplePdfUrl}
          height="100%"
          onDocumentLoad={handleDocumentLoad}
          onPageChange={handlePageChange}
          onZoomChange={handleZoomChange}
          onPrint={handlePrint}
          onDownload={handleDownload}
          onReady={handleReady}
        />
      </div>

      {/* Minimal Toolbar */}
      <h2>Minimal Toolbar (No Sidebar)</h2>
      <div style={{ height: '400px', marginBottom: '40px' }}>
        <PdfViewer
          fileUrl={samplePdfUrl}
          height="100%"
          showSidebar={false}
          enablePrint={false}
          enableDownload={false}
          enableRotation={false}
          enableFullScreen={false}
        />
      </div>

      {/* Dark Theme */}
      <h2>Dark Theme</h2>
      <div style={{ height: '400px', marginBottom: '40px' }}>
        <PdfViewer
          fileUrl={samplePdfUrl}
          height="100%"
          theme="dark"
          showSidebar={false}
        />
      </div>

      {/* Custom Initial State */}
      <h2>Custom Initial State (Page 2, 150% Zoom)</h2>
      <div style={{ height: '400px', marginBottom: '40px' }}>
        <PdfViewer
          fileUrl={samplePdfUrl}
          height="100%"
          initialPage={2}
          initialZoom={1.5}
          showSidebar={false}
        />
      </div>

      {/* Page Width Fit */}
      <h2>Page Width Fit</h2>
      <div style={{ height: '400px', marginBottom: '40px' }}>
        <PdfViewer
          fileUrl={samplePdfUrl}
          height="100%"
          initialZoom={SpecialZoomLevel.PageWidth}
          showSidebar={false}
        />
      </div>
    </div>
  );
};

export default PdfViewerExample;
