import React,{useState,useEffect} from 'react'
import { Grid, Dialog} from '@material-ui/core';
import { Worker,Viewer } from '@react-pdf-viewer/core';
import { zoomPlugin } from '@react-pdf-viewer/zoom';
import { rotatePlugin } from '@react-pdf-viewer/rotate';
import { pageNavigationPlugin,} from '@react-pdf-viewer/page-navigation';
import '@react-pdf-viewer/page-navigation/lib/styles/index.css';
import '@react-pdf-viewer/core/lib/styles/index.css';
import '@react-pdf-viewer/zoom/lib/styles/index.css';


export default function DocumentPreviewDialog(props) {
    const{open,setPreview,previewUrls}=props;
    const[openDocumentUrl,setOpenDocumentUrl]=useState(previewUrls[0])
    const handleClose =()=>{
        setPreview(false)
    }
    const zoomPluginInstance = zoomPlugin();
    const rotatePluginInstance = rotatePlugin();
    const pageNavigationPluginInstance = pageNavigationPlugin();
const { ZoomPopover } = zoomPluginInstance;
const {  RotateForwardButton } = rotatePluginInstance;
const {  GoToNextPage, GoToPreviousPage,CurrentPageInput,NumberOfPages } = pageNavigationPluginInstance;

useEffect(()=>{
  setOpenDocumentUrl(previewUrls[0])
},[open])

function DocPdfViewer(props){
  return(
    <div
    style={{
        height: '680px',
        width: '700px',
    }}
  >
     <div
        style={{
            alignItems: 'center',
            backgroundColor: '#eeeeee',
            borderBottom: '1px solid rgba(0, 0, 0, 0.1)',
            display: 'flex',
            justifyContent: 'space-between',
            padding: '4px',
        }}
    >
      <div style={{padding:'0px 2px',display:'flex'}}>
        <GoToPreviousPage />
        <GoToNextPage />
        <div style={{padding:'0px 2px', display:'flex'}}>
            <div style={{ width:'35px'}}>
            <CurrentPageInput />
            </div>
            <div style={{ margin:'8px 0px 0px 8px'}}>
            of  <NumberOfPages />
            </div>
            
        </div>
      </div>     
      
      <ZoomPopover />
      <div style={{ padding: '0px 2px' }}>
        <RotateForwardButton />
      </div>
    </div>
    <Viewer fileUrl= {openDocumentUrl} plugins={[zoomPluginInstance,rotatePluginInstance,pageNavigationPluginInstance]}/>
  </div>

)
}



  return (
    <Dialog
    open={open}
    onClose={handleClose}
    fullWidth
    maxWidth='md'
    >
        <Grid container style={{padding:'10px'}}>
            <Grid item md={3} >
              <h3>Documents in the Claim</h3>   
               {previewUrls.map(
                (docUrl,index)=>(
                  
                  <Grid 
                  item  
                  key={index}
                  onClick={()=>setOpenDocumentUrl(docUrl)}
                  style={{
                    padding:'1px',
                    //width:'100%',
                    borderRadius:'2px',
                    backgroundColor: openDocumentUrl === docUrl ?  'yellow' :'#fff',
                    cursor:'pointer'
                    }}
                  >
                  <p>
                   Document - {index +1}</p>
                  </Grid>
                )
               )}
            </Grid>
            <Grid item md={9}>
            <Worker workerUrl="https://unpkg.com/pdfjs-dist@2.6.347/build/pdf.worker.min.js">
             <DocPdfViewer />
             </Worker>
            </Grid>
        </Grid>
        
    </Dialog>
  )
}
