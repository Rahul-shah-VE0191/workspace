import React, { useEffect } from 'react';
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
import Style from './style';
import useApiFetch from '../../../hooks/useApiFetch';
import { CacheDispatchContext } from '../../../context/cache-context';

export default function DeleteDialog(props) {
  const classes = Style();
  const [open, setOpen] = React.useState(false);
  const cacheDispatch = React.useContext(CacheDispatchContext);
  
  const apiFetch= useApiFetch()
  useEffect(() => {
    setOpen(props.openDialog);
  }, [props.openDialog]);

  const handleClose = () => {
    setOpen(false);
    props.setOpenDialog(false);
  };

  const handleDialogConfirm = () => {
    if (props.passID) {
      props.handleConfirm(props.id);
    }else if(props.deleteId){
      apiFetch(`/ppq/${props.deleteId}?org=${props.org}`,{
        method: 'DELETE',
      })
      .then(response =>{
         cacheDispatch({type:'SET_REFRESH',payload:true})
          alert("Deleted Successfully")
          cacheDispatch({type:'SET_REFRESH',payload:false})
      })
      .catch(error =>{
        alert("Error: " + error.message)
      })
    }
     else {
      props.handleConfirm();
    }
    setOpen(false);
    props.setOpenDialog(false);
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
          <Typography variant='h6'>Delete Confirmation</Typography>
        </DialogTitle>
        <Divider />
        <DialogContent>
          <Typography variant='body1'>
            Are you sure you want to delete?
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
            Delete
          </Button>
        </DialogActions>
      </Dialog>
    </Grid>
  );
}
