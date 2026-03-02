import { Dialog, DialogContent, DialogTitle, Grid } from '@material-ui/core'
import React, { useEffect } from 'react'
import Style from '../CustomComponents/style';

import BackButton from '../FormComponents/BackButton';
import ProcedureOverride from '../../procedures/procedureMapping/ProcedureOverrideDialog';

function OverRideDialog(props) {
    const classes = Style();
    
   // const [open, setOpen] = React.useState(false);
    const{showDialog, setShowDialog,selectedItems,OverrideConfiguration,procedure,caseType,modification_history} =props



  return (

    <Dialog 
     open={showDialog} 
     className={classes.dialogContainer}
     fullWidth
     maxWidth={'md'}
     >
      <DialogTitle >
        <Grid item direction='row'  style={{display: 'flex',justifyContent:'space-between',width:"100%"}}>
        <Grid item>
          <BackButton /> 
        </Grid>
        <Grid item style={{display: 'flex',justifyContent:'space-between'}}>
          <Grid item style={{paddingTop: '10px',border:'1px solid blue', padding:'8px', background:'#106bbe', color:'#fff', marginRight:'10px'}}>
          {props.selectedInsurerValue} 
          </Grid>
        </Grid>
       
      </Grid>
     </DialogTitle>
      <DialogContent>
       <ProcedureOverride 
       selectedInsurerValue = {props.selectedInsurerValue}
       createPreAuth={false}
       selectedPreAuthItems={selectedItems}
      PreAuthconfiguration={OverrideConfiguration}
      overrideProcedure={procedure}
      caseType={caseType} 
      modification_history={modification_history}
       />
      </DialogContent>
      
    </Dialog>

  )
}

export default OverRideDialog