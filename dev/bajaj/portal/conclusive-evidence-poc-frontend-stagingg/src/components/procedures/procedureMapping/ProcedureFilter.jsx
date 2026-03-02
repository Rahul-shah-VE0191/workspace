import React,{ Fragment, useState, useEffect } from 'react'
import { Typography, Grid, Checkbox, IconButton } from '@material-ui/core';
import FormMultiSelect from '../../atoms/FormComponents/FormMultiSelect';
import AddIcon from '@material-ui/icons/Add';
import RemoveIcon from '@material-ui/icons/Remove';
import FormButton from '../../atoms/FormComponents/FormButton';
import {CacheDispatchContext } from '../../../context/cache-context';



export default function ProcedureFilter(props){
  
    const [showFilter, setShowFilter] = useState(props.selectId=== 'procedureQuestions' ? false : true);
    const [resetFilter, setResetFilter] = useState(false);
    const [error, setError] = React.useState(false);
    const [selectedData, setSelectedData] = useState([]);
    const cacheDispatch = React.useContext(CacheDispatchContext);
    


    const handleItemsSelect = (items) => {
        setSelectedData({ ...selectedData, ...items });
      };

      const handleResetFilter = () => {
        setResetFilter(true);
        setError(false);
        setSelectedData([]);
        cacheDispatch({ type: 'SET_SEARCH_QUERY', payload: null });
        props.selectId === 'rules' && props.setOpenTable(false)
        
      };
      const filterSelectedData = () => {
        let res = {};
    
        Object.entries(selectedData).map((data) => {
          
          if (data[1].length > 0) {
            res = {
              ...res,
              ...{
                [`${
                  data[0] 
                  
                }`]:
                 data[0] === 'caseType'
                    ? data[1]
                   : data[0]==='procedureCode'
                   ? data[1].map((object) =>
                   object.procedure_code
              )
                  : data[1].map((object) =>
                           object.name
                      ),
              },
            };
          }
        });
       
        return res;
        
      };
    

    
      const handlesubmitdata = () => {
        const selectedFilteredData = filterSelectedData();
        
        
        return { ...selectedFilteredData };
      };
      const handleFilterSubmit = () => {
        cacheDispatch({ type: 'SET_ENABLE_SEARCH', payload: true });
        const data = handlesubmitdata();
        cacheDispatch({ type: 'SET_SEARCH_QUERY', payload: data });
       props.selectId === 'rules' && props.setOpenTable(true)
        setShowFilter(false)
        // props.getSearchData(data);
      };

    return(
        <>
         <Grid container direction='column' spacing={2} style={{ display: 'flex', flexDirection: 'row' , alignContent: 'space-between', justifyContent:'flex-end', marginTop: '7px'}}>
    
    <Grid
        item
        container
        
        direction='row'
        style={{ backgroundColor: '#f4f4f4', width:'140px' }}
      >
        <Grid item>
          {showFilter === false && (
            <IconButton size='small' onClick={() => setShowFilter(true)}>
              <AddIcon fontSize='small' />
            </IconButton>
          )}
          {showFilter === true && (
            <IconButton size='small' onClick={() => setShowFilter(false)}>
              <RemoveIcon fontSize='small' />
            </IconButton>
          )}
        </Grid>
        <Grid item style={{ marginTop: '1px' }}>
          <Typography
            variant='button'
            display='inline'
            style={{ marginLeft: '20px' }}
          >
            Filter
          </Typography>
        </Grid>
      </Grid>
      <Grid
        item
        container
        style={{
            transform: showFilter === true ? 'scaleY(1)' : 'scaleY(0)',
            backgroundColor: ' #D9D9D9',
            marginTop:'30px',
            marginLeft:'20px',
            marginRight:'20px',
            padding:'15px 25px',
            transition: 'all 300ms ease-in-out',
            transformOrigin: 'top',
            //  visibility: showFilter === true ? 'none' : 'block',
            marginBottom: 0,
            //paddingBottom: 0,
            height: `${showFilter === true ? 'auto' : 0}`,
            borderRadius:'15px'
            // ' transition-timing-function': 'linear, step-end',
        }}
        >
    <Fragment>
    <Grid item container direction='row' spacing={3}style={{padding:'10px'}}>
    
    <Grid item container direction='row' spacing={2}>
        <Grid  item >
            <Typography variant='subtitle2'>Procedure Code : </Typography>
            <Grid item style={{background:'#F5F4F4',marginTop:'5px',  borderRadius:'10px',width:"280px"}}>
                <FormMultiSelect 
                    placeholder='Select Procedure Code'
                    id='procedureCode'
                    module={'procedures'}
                    selectionLimit={10}
                    handleSelect={handleItemsSelect}
                    displayValue='procedure_code'
                    selectedData={setSelectedData}
                    returnValue={'ALL'}
                    resetFilter={resetFilter}
                    setResetFilter={setResetFilter}

                    selectInsurer={props.selectInsurer}
                   
                />
            </Grid>
        </Grid>
        <Grid  item >
            <Typography variant='subtitle2'>Procedures :  </Typography>
            <Grid item style={{background:'#F5F4F4',marginTop:'5px',  borderRadius:'10px',width:"280px"}}>
                <FormMultiSelect 
                    placeholder='Select Procedures'
                    id='procedureName'
                    module={'procedures'}
                    selectionLimit={10}
                    handleSelect={handleItemsSelect}
                    displayValue='name'
                    selectedData={setSelectedData}
                    returnValue={'ALL'}
                    resetFilter={resetFilter}
                    setResetFilter={setResetFilter}
                    selectInsurer={props.selectInsurer}
                />
            </Grid>
        </Grid>
        {
          props.selectId !== 'procedureQuestions' && (
            <>
             <Grid  item >
            <Typography variant='subtitle2'>Diagnosis : </Typography>
            <Grid item style={{background:'#F5F4F4',marginTop:'5px',  borderRadius:'10px',width:"280px"}}>
                <FormMultiSelect 
                    placeholder='Select Diagnoses'
                    id='diagnoses'
                    module={'diagnoses'}
                    handleSelect={handleItemsSelect}
                    displayValue='name'
                    selectedData={setSelectedData}
                    returnValue={'ALL'}
                    resetFilter={resetFilter}
                    setResetFilter={setResetFilter}
                    selectInsurer={props.selectInsurer}
                    selectALL={true}
                />
            </Grid>
            </Grid>
            <Grid  item >
                <Typography variant='subtitle2'>Document : </Typography>
                <Grid item style={{background:'#F5F4F4',marginTop:'5px',  borderRadius:'10px',width:"280px"}}>
                    <FormMultiSelect 
                        placeholder='Select Document'
                        id='document'
                        module={'document'}
                        handleSelect={handleItemsSelect}
                        displayValue='name'
                        selectedData={setSelectedData}
                        returnValue={'ALL'}
                        resetFilter={resetFilter}
                        setResetFilter={setResetFilter}
                        selectInsurer={props.selectInsurer}
                    />
                </Grid>
            </Grid>
            <Grid  item >
                <Typography variant='subtitle2'>Clinical Attributes: </Typography>
                <Grid item style={{background:'#F5F4F4',marginTop:'5px',  borderRadius:'10px',width:"280px"}}>
                    <FormMultiSelect 
                        placeholder='Select Clinical Attributes'
                        id='clinicalAttribute'
                        module={'clinicalAttribute'}
                        handleSelect={handleItemsSelect}
                        displayValue='name'
                        selectedData={setSelectedData}
                        returnValue={'ALL'}
                        resetFilter={resetFilter}
                        setResetFilter={setResetFilter}
                        selectInsurer={props.selectInsurer}
                    />
                </Grid>
            </Grid>
            </>
          ) 
        }
        {
          props.selectId === 'procedureQuestions' && (
            <>
            <Grid  item >
            <Typography variant='subtitle2'>Questions :  </Typography>
            <Grid item style={{background:'#F5F4F4',marginTop:'5px',  borderRadius:'10px',width:"280px"}}>
                <FormMultiSelect 
                    placeholder='Select Questions'
                    id='question'
                    module={'procedures'}
                    selectionLimit={10}
                    handleSelect={handleItemsSelect}
                    displayValue='name'
                    selectedData={setSelectedData}
                    returnValue={'ALL'}
                    resetFilter={resetFilter}
                    setResetFilter={setResetFilter}
                    selectInsurer={props.selectInsurer}
                />
            </Grid>
        </Grid>
        <Grid  item >
            <Typography variant='subtitle2'>Question Type :  </Typography>
            <Grid item style={{background:'#F5F4F4',marginTop:'5px',  borderRadius:'10px',width:"280px"}}>
                <FormMultiSelect 
                    placeholder='Select Question Type'
                    id='question'
                    module={'procedures'}
                    selectionLimit={10}
                    handleSelect={handleItemsSelect}
                    displayValue='name'
                    selectedData={setSelectedData}
                    returnValue={'ALL'}
                    resetFilter={resetFilter}
                    setResetFilter={setResetFilter}
                    selectInsurer={props.selectInsurer}
                />
            </Grid>
        </Grid>
        </>

          )
        }
    </Grid>
        <Grid item container direction='row' spacing={2} style={{display: 'flex', justifyContent:'flex-end'}}>
            <Grid item>
            <FormButton
                buttonText='Filter'
                type='submit'
                disabled={error === true  }
                handleButtonClick={selectedData.length !== 0 && handleFilterSubmit }
            />
            </Grid>
            <Grid item>
            <FormButton
                buttonText=' Reset Filter'
                type='submit'
                color='white !important'
                disabled={false}
                handleButtonClick={handleResetFilter}
            />
            </Grid>
        </Grid>
    
    </Grid>
   
   
    </Fragment>
   </Grid>
      

   </Grid>
        </>
    )

};