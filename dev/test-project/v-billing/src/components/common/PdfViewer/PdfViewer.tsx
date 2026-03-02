import React, { useCallback, useMemo } from 'react';
import {
  Viewer,
  Worker,
  SpecialZoomLevel,
  RotateDirection,
} from '@react-pdf-viewer/core';
import {
  defaultLayoutPlugin,
  ToolbarProps,
  ToolbarSlot,
} from '@react-pdf-viewer/default-layout';
import type {
  DocumentLoadEvent,
  PageChangeEvent,
  ZoomEvent,
  RenderPageProps,
  LoadError,
} from '@react-pdf-viewer/core';

// Import styles
import '@react-pdf-viewer/core/lib/styles/index.css';
import '@react-pdf-viewer/default-layout/lib/styles/index.css';

import styles from './PdfViewer.module.css';

// PDF.js worker URL - using CDN for reliability
const PDFJS_WORKER_URL = `https://unpkg.com/pdfjs-dist@3.11.174/build/pdf.worker.min.js`;

/**
 * Zoom level types supported by the viewer
 */
export type ZoomLevel = number | SpecialZoomLevel;

/**
 * Theme options for the PDF viewer
 */
export type PdfViewerTheme = 'light' | 'dark' | 'auto';

/**
 * Scroll mode options
 */
export type ScrollMode = 'vertical' | 'horizontal' | 'wrapped' | 'page';

/**
 * Page layout options
 */
export type PageLayout = 'single' | 'dual' | 'dualCover';

/**
 * Props for custom toolbar rendering
 */
export interface CustomToolbarProps {
  toolbarSlot: ToolbarSlot;
  currentPage: number;
  totalPages: number;
  zoom: number;
}

/**
 * PDF Viewer Component Props
 */
export interface PdfViewerProps {
  /** PDF file source - URL, base64, or ArrayBuffer */
  fileUrl: string | Uint8Array;

  /** Initial page number (1-indexed) */
  initialPage?: number;

  /** Initial zoom level */
  initialZoom?: ZoomLevel;

  /** Height of the viewer container */
  height?: string | number;

  /** Width of the viewer container */
  width?: string | number;

  /** Theme for the viewer */
  theme?: PdfViewerTheme;

  /** Enable/disable the toolbar */
  showToolbar?: boolean;

  /** Enable/disable the sidebar */
  showSidebar?: boolean;

  /** Enable/disable page thumbnails */
  showThumbnails?: boolean;

  /** Enable/disable bookmarks panel */
  showBookmarks?: boolean;

  /** Enable/disable attachments panel */
  showAttachments?: boolean;

  /** Enable/disable printing */
  enablePrint?: boolean;

  /** Enable/disable download */
  enableDownload?: boolean;

  /** Enable/disable search */
  enableSearch?: boolean;

  /** Enable/disable full screen mode */
  enableFullScreen?: boolean;

  /** Enable/disable zoom controls */
  enableZoom?: boolean;

  /** Enable/disable page navigation */
  enableNavigation?: boolean;

  /** Enable/disable rotation */
  enableRotation?: boolean;

  /** Custom CSS class for the container */
  className?: string;

  /** Custom inline styles for the container */
  style?: React.CSSProperties;

  /** Loading component to show while PDF is loading */
  loadingComponent?: React.ReactElement;

  /** Error component to show when PDF fails to load */
  errorComponent?: React.ReactElement;

  /** Render custom page layer */
  renderPage?: (props: RenderPageProps) => React.ReactElement;

  /** Custom toolbar renderer */
  renderToolbar?: (props: CustomToolbarProps) => React.ReactElement;

  // ============ Events ============

  /** Callback when document is loaded successfully */
  onDocumentLoad?: (event: DocumentLoadEvent) => void;

  /** Callback when document fails to load */
  onDocumentLoadError?: (error: LoadError) => void;

  /** Callback when page changes */
  onPageChange?: (event: PageChangeEvent) => void;

  /** Callback when zoom level changes */
  onZoomChange?: (event: ZoomEvent) => void;

  /** Callback when print is triggered */
  onPrint?: () => void;

  /** Callback when download is triggered */
  onDownload?: () => void;

  /** Callback when viewer is ready */
  onReady?: () => void;
}

/**
 * Default loading component
 */
const DefaultLoadingComponent: React.FC<{ progress: number }> = ({ progress }) => (
  <div className={styles.loading}>
    <div className={styles.loadingSpinner} />
    <p className={styles.loadingText}>Loading PDF... {Math.round(progress)}%</p>
  </div>
);

/**
 * Default error component
 */
const DefaultErrorComponent: React.FC<{ message?: string }> = ({ message }) => (
  <div className={styles.error}>
    <div className={styles.errorIcon}>⚠️</div>
    <p className={styles.errorTitle}>Failed to load PDF</p>
    <p className={styles.errorMessage}>
      {message || 'An error occurred while loading the document.'}
    </p>
  </div>
);

/**
 * PdfViewer - A reusable PDF viewer component built with @react-pdf-viewer
 *
 * @example
 * ```tsx
 * <PdfViewer
 *   fileUrl="/path/to/document.pdf"
 *   initialPage={1}
 *   initialZoom={1.0}
 *   showToolbar={true}
 *   onDocumentLoad={(e) => console.log('Loaded', e.doc.numPages)}
 *   onPageChange={(e) => console.log('Page:', e.currentPage)}
 * />
 * ```
 */
export const PdfViewer: React.FC<PdfViewerProps> = ({
  fileUrl,
  initialPage = 1,
  initialZoom = SpecialZoomLevel.PageFit,
  height = '100%',
  width = '100%',
  theme = 'light',
  showToolbar = true,
  showSidebar = true,
  showThumbnails = true,
  showBookmarks = true,
  showAttachments = true,
  enablePrint = true,
  enableDownload = true,
  enableSearch = true,
  enableFullScreen = true,
  enableZoom = true,
  enableNavigation = true,
  enableRotation = true,
  className,
  style,
  loadingComponent,
  errorComponent,
  renderPage,
  onDocumentLoad,
  onDocumentLoadError,
  onPageChange,
  onZoomChange,
  onPrint,
  onDownload,
  onReady,
}) => {
  // Handle document load
  const handleDocumentLoad = useCallback(
    (e: DocumentLoadEvent) => {
      onDocumentLoad?.(e);
      onReady?.();
    },
    [onDocumentLoad, onReady]
  );

  // Handle page change
  const handlePageChange = useCallback(
    (e: PageChangeEvent) => {
      onPageChange?.(e);
    },
    [onPageChange]
  );

  // Handle zoom change
  const handleZoomChange = useCallback(
    (e: ZoomEvent) => {
      onZoomChange?.(e);
    },
    [onZoomChange]
  );

  // Custom toolbar render function
  const renderToolbarFn = useCallback(
    (Toolbar: (props: ToolbarProps) => React.ReactElement) => (
      <Toolbar>
        {(slots: ToolbarSlot) => {
          const {
            CurrentPageInput,
            Download,
            EnterFullScreen,
            GoToNextPage,
            GoToPreviousPage,
            NumberOfPages,
            Print,
            Rotate,
            ShowSearchPopover,
            Zoom,
            ZoomIn,
            ZoomOut,
          } = slots;

          return (
            <div className={styles.toolbar}>
              <div className={styles.toolbarLeft}>
                {enableSearch && <ShowSearchPopover />}
                {enableNavigation && (
                  <>
                    <GoToPreviousPage />
                    <CurrentPageInput /> / <NumberOfPages />
                    <GoToNextPage />
                  </>
                )}
              </div>
              <div className={styles.toolbarCenter}>
                {enableZoom && (
                  <>
                    <ZoomOut />
                    <Zoom />
                    <ZoomIn />
                  </>
                )}
              </div>
              <div className={styles.toolbarRight}>
                {enableRotation && <Rotate direction={RotateDirection.Forward} />}
                {enableFullScreen && <EnterFullScreen />}
                {enablePrint && (
                  <div onClick={onPrint}>
                    <Print />
                  </div>
                )}
                {enableDownload && (
                  <div onClick={onDownload}>
                    <Download />
                  </div>
                )}
              </div>
            </div>
          );
        }}
      </Toolbar>
    ),
    [
      enableSearch,
      enableNavigation,
      enableZoom,
      enableRotation,
      enableFullScreen,
      enablePrint,
      enableDownload,
      onPrint,
      onDownload,
    ]
  );

  // Initialize the default layout plugin
  const defaultLayoutPluginInstance = defaultLayoutPlugin({
    sidebarTabs: (defaultTabs) => {
      if (!showSidebar) return [];
      return defaultTabs.filter((tab) => {
        if (tab.title === 'Thumbnail' && !showThumbnails) return false;
        if (tab.title === 'Bookmark' && !showBookmarks) return false;
        if (tab.title === 'Attachment' && !showAttachments) return false;
        return true;
      });
    },
    renderToolbar: showToolbar ? renderToolbarFn : () => <></>,
  });

  // Container styles
  const containerStyle: React.CSSProperties = useMemo(
    () => ({
      height: typeof height === 'number' ? `${height}px` : height,
      width: typeof width === 'number' ? `${width}px` : width,
      ...style,
    }),
    [height, width, style]
  );

  // Theme class
  const themeClass = useMemo(() => {
    switch (theme) {
      case 'dark':
        return styles.themeDark;
      case 'auto':
        return styles.themeAuto;
      default:
        return styles.themeLight;
    }
  }, [theme]);

  // Loading render function
  const renderLoader = useCallback(
    (percentages: number): React.ReactElement => {
      if (loadingComponent) {
        return loadingComponent;
      }
      return <DefaultLoadingComponent progress={percentages} />;
    },
    [loadingComponent]
  );

  // Error render function
  const renderError = useCallback(
    (error: LoadError): React.ReactElement => {
      onDocumentLoadError?.(error);
      if (errorComponent) {
        return errorComponent;
      }
      return <DefaultErrorComponent message={error.message} />;
    },
    [errorComponent, onDocumentLoadError]
  );

  return (
    <div
      className={`${styles.container} ${themeClass} ${className || ''}`}
      style={containerStyle}
    >
      <Worker workerUrl={PDFJS_WORKER_URL}>
        <Viewer
          fileUrl={fileUrl}
          defaultScale={initialZoom}
          initialPage={initialPage - 1} // Convert to 0-indexed
          plugins={[defaultLayoutPluginInstance]}
          onDocumentLoad={handleDocumentLoad}
          onPageChange={handlePageChange}
          onZoom={handleZoomChange}
          renderLoader={renderLoader}
          renderError={renderError}
          renderPage={renderPage}
          theme={theme === 'dark' ? 'dark' : 'light'}
        />
      </Worker>
    </div>
  );
};

export default PdfViewer;
