import React,{useState} from 'react'
import { Dialog, DialogContent, DialogTitle, Grid } from '@material-ui/core'
import ProcedureOverride from './ProcedureOverrideDialog'
import BackButton from '../../atoms/FormComponents/BackButton'
import { useEffect } from 'react'

function CreatePreAuthDialogue(props){
    const[closeDialog,setCloseDialog]=useState(false)
    const {open,procedure,getInsurer,preauthConfiguration,selectedItems,setCreatePreAuth}=props
    useEffect(()=>{
        closeDialog=== true && setCreatePreAuth(false)  
    },[closeDialog])
    return(
        <Dialog 
        open={open} 
        onClose={setCreatePreAuth}
        fullWidth
        maxWidth={'md'}
        >
            <DialogTitle >
            <Grid item direction='row'  style={{display: 'flex',justifyContent:'space-between',width:"100%"}}>
                <Grid item>
                    <BackButton /> 
                </Grid>
                <Grid item>
                <h3>Create preauth procedure for {procedure.name}</h3>
                </Grid>
            </Grid>
            </DialogTitle>
            <DialogContent>
                <ProcedureOverride  
                preathProcedure ={procedure}
                createPreAuth={true}
                selectedInsurerValue = {getInsurer}
                selectedPreAuthItems={selectedItems}
                PreAuthconfiguration={preauthConfiguration}
                setCloseDialog={setCloseDialog}
                />
            </DialogContent>

        </Dialog>
    )
}
export default CreatePreAuthDialogue