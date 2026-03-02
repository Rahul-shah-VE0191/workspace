import React,{  useState,useEffect} from 'react'
import { Grid, Dialog, DialogContent, DialogTitle} from '@material-ui/core';
import FormMultiSelect from '../atoms/FormComponents/FormMultiSelect';
import FormButton from '../atoms/FormComponents/FormButton.jsx'
import useApiFetch from '../../hooks/useApiFetch';

export default function AddProcedureName (props){
    const [selectedData, setSelectedData] = useState([]);
    const {open,setProcedureDialogOpen,selectionItems,setRefresh}=props
    const [loading, setLoading] = useState(true);
    const[show,setShow] = useState(false);
    const claimsList=[]
    const apiFetch = useApiFetch();

    useEffect(()=>{
    selectionItems.map((item)=>{
      item.vneuron_procedure_codes.length === 0 && setShow(true)
      })
    },[open])

     const handleItemsSelect = (items) => {
       setSelectedData({ ...selectedData, ...items });
      
     };
     const selectedClaims =()=>{
      selectionItems.map((item)=>{
        claimsList.push(item.obj_id)
      })
      return claimsList;
     }
     const handleClose= ()=>{
      setRefresh(true)
      setShow(false)
      setProcedureDialogOpen(false) 
    }
     const handleSubmit =()=>{
     const claimId= selectedClaims()
     const procedureList =[]
     selectedData.procedureCode.map((item)=>{
      procedureList.push(item.procedure_code)
     })
     const addProcedureData={
      claimIdList:claimId,
      procCodeList:procedureList
     }
  setLoading(false)
      apiFetch(`/claims/addProcName?downloaded=true`,{
        method:'PUT',
        data:JSON.stringify(addProcedureData)
      })
      .then((response)=>{
        alert(response.Message)
        setLoading(true)
        setRefresh(true)
        setProcedureDialogOpen(false)
        setShow(false)
        
        
      })
      .catch((err)=> console.error(err))
       
     }
     return(
       
       <Dialog  
       open={open} 
        >{
          loading !== false 
          ?
          (
            <div style={{width:'600px', height:'auto', padding:"20px 30px"}}>
              <DialogTitle>Add Procedure Name</DialogTitle>
              {show === true ?(
                <DialogContent>
                <Grid item style={{background:'#F5F4F4',width:"280px"}}>
                <FormMultiSelect 
                            placeholder='Select Procedures'
                            id='procedureCode'
                            module={'procedures'}
                            selectionLimit={10}
                            handleSelect={handleItemsSelect}
                            displayValue={{
                              option1: 'procedure_code',
                              option2: 'name',
                            }}
                            selectedData={setSelectedData}
                            returnValue={'ALL'}
                        />
                    </Grid>
                    <Grid item container direction='row' spacing={2} style={{display: 'flex', justifyContent:'flex-end', paddingRight:'10px'}}>
                    <Grid item>
                    <FormButton
                        buttonText='Submit'
                        type='submit'
                        handleButtonClick={handleSubmit}
                    />
                    </Grid>
                    <Grid item>
                    <FormButton
                        buttonText='Cancel'
                        //type='submit'
                        color='gray'
                        handleButtonClick={handleClose}
                    />
                    </Grid>
                   </Grid>
                </DialogContent>

              ):(
                <DialogContent>
                  <p>The selected claim already has procedure name/code, do you want to override it?</p>
                  <Grid item container direction='row' spacing={2} style={{display: 'flex', justifyContent:'flex-end', paddingRight:'10px'}}>
                    <Grid item>
                    <FormButton
                        buttonText='Proceed'
                        type='submit'
                        handleButtonClick={()=>setShow(true)}
                    />
                    </Grid>
                    <Grid item>
                    <FormButton
                        buttonText='Cancel'
                        //type='submit'
                        color='gray'
                        handleButtonClick={handleClose}
                    />
                    </Grid>
                   </Grid>

                </DialogContent>
              )}
              
         </div>

          )
          :(
            <div style={{display:'flex', justifyContent:'center',alignItems:'center', padding:'40px'}}>
              <h4>Loading ..........</h4>
            </div>
          )
        }
         
       </Dialog>
     )
   }