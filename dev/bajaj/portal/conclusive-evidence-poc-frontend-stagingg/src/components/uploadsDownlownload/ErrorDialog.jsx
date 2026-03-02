import React from 'react'
import { Grid, Dialog, } from '@material-ui/core';
import CloseIcon from '@mui/icons-material/Close';

export default    function ErrorDialog(props) {
    const {open,errorMessage,setErrorDialog}=props
    return(
      <Dialog
      open={open}>
      <div style={{display:'flex',width:'auto',padding:'20px'}}>
        <Grid style={{marginTop:'25px'}}>
          <b>Error Response:   </b>  
          <p style={{fontSize:"16px"}}>{errorMessage}</p>
        </Grid>
        <CloseIcon  onClick={()=>setErrorDialog(false)}/>
      </div>
      </Dialog>
    )
  }