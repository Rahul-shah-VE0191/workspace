import React from 'react';
import Button from '@material-ui/core/Button';
import {
  Grid,
  Dialog,
  DialogActions,
  DialogContent,
  DialogTitle,
  Typography,
  Divider,
} from '@material-ui/core';
import Style from '../atoms/style'
import useApiFetch from '../../hooks/useApiFetch';

export default function ConfirmationDialog(props){
    const classes = Style();
    const apiFetch = useApiFetch();
    const{open,setOpen,items,setRefresh}=props

    const handleClose = () => {
        setOpen(false);
      };

      const handleDialogConfirm = () => {
        const pauseData= []
        items.slice(1).map((item)=>{
          item.allocation_status !== 'ASSIGNED'&&
          item.status_info['status']!== 'FULLY_PROCESSED'&&
          item.status_info['status']!== 'CREATED'&&
          pauseData.push(item.batchName)
        })
        const priorityData = items[0].batchName
        apiFetch('/claim/batch/batchStatus?downloaded=true',{
          method: 'PUT', data: JSON.stringify({
            nameList:[priorityData],
            status:'TO_BE_PROCESSED'
          })
        })
        .then()
        .catch((error)=> console.error(error))
        apiFetch('/claim/batch/batchStatus?downloaded=true',{
          method: 'PUT', data: JSON.stringify({
            nameList:pauseData,
            status:'PAUSED'
          })
        })
        .then((response)=> {
          alert(response.Message)
          setRefresh(true)
        })
        .catch((error)=> console.error(error))
        
        setOpen(false);
        
      };

      return (
        <Grid container>
          <Dialog
            open={open}
            onClose={handleClose}
            className={classes.dialogContainer}
          >
            <DialogTitle
              disableTypography
              id='alert-dialog-title'
              className={classes.dialogHeader}
            >
              <Typography variant='h6'> Confirmation to change batch priority</Typography>
            </DialogTitle>
            <Divider />
            <DialogContent>
              <Typography variant='body1'>
                Are you sure you want to change priority?
              </Typography>
              <Typography variant='body1'>
              <b>Note:</b> While you change priority of the batches only 1st batch will be processed and 
              all other batches would be on pause until the priority batch finsh it tasks
              </Typography>
            </DialogContent>
            <DialogActions style={{ padding: 20 }}>
              <Button variant='contained' onClick={handleClose} color='default'>
                Cancel
              </Button>
              <Button
                variant='contained'
                onClick={handleDialogConfirm}
                color='primary'
              >
                Proceed
              </Button>
            </DialogActions>
          </Dialog>
        </Grid>
      );
}