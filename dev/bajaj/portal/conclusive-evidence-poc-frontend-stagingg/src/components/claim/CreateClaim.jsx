import React, { useState, useEffect, useContext, Fragment } from 'react';
//import { Document, Page } from 'react-pdf';
import { useHistory } from 'react-router-dom';

import { ImageLoader } from './Loader';

import { makeStyles } from '@material-ui/core/styles';
import FormMultiSelect from '../atoms/FormComponents/FormMultiSelect';
import Typography from '@material-ui/core/Typography';
import Grid from '@material-ui/core/Grid';
import Paper from '@material-ui/core/Paper';
import FormControl from '@material-ui/core/FormControl';
import Button from '@material-ui/core/Button';
import Chip from '@material-ui/core/Chip';
import Input from '@material-ui/core/Input';
import TextField from '@material-ui/core/TextField';
import { Card, IconButton } from '@material-ui/core';
//import CardActionArea from '@material-ui/core/CardActionArea';
import CardMedia from '@material-ui/core/CardMedia';
import { AuthContext } from '../../context/auth-context';
import CardActions from '@material-ui/core/CardActions';
import { SmallLightTooltip } from '../atoms/CustomComponents/ToolTipLight';
import Divider from '@material-ui/core/Divider';
import InputLabel from '@material-ui/core/InputLabel';
import MenuItem from '@material-ui/core/MenuItem';
import Select from '@material-ui/core/Select';
import CloudUploadIcon from '@material-ui/icons/CloudUpload';
import { CardContent } from '@material-ui/core';
import { NavigateToListClaims } from './ListClaim';
import { Checkbox } from '@material-ui/core';
import FormAutocomplete from '../atoms/FormComponents/FormAutocomplete';

import { Multiselect } from 'multiselect-react-dropdown';
import CloseIcon from '@material-ui/icons/Close';

import useApiFetch from '../../hooks/useApiFetch';
import {
  CacheDispatchContext,
  CacheStateContext,
} from '../../context/cache-context';

const useStyles = makeStyles((theme) => ({
  root: {
    flexGrow: 1,
  },
  margin: {
    margin: theme.spacing(1),
  },
  input: {
    display: 'none',
  },
  paper: {
    flexGrow: 1,
    padding: theme.spacing(2),
    // textAlign: 'center',
  },
  form: {
    'padding-top': theme.spacing(2),
    'padding-bottom': theme.spacing(2),
  },
  formControl: {
    // margin: theme.spacing(1),
    //minWidth: 'auto',
  },
  documentImage: {
    position: 'relative',
    width: 200,
    height: 200,
  },
  deleteImageButton: {
    position: 'absolute',
    left: 0,
    right: 0,
    top: 0,
    bottom: 0,
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    color: theme.palette.common.white,
  },
  delIcon: {
    marginLeft: 'auto',
  },
  uploadDocMedia: {
    maxHeight: 100,
    maxWidth: 200,
  },
  uploadDocCard: {
    height: 160,
    color: 'grey',
  },
  chips: {
    display: 'flex',
    flexWrap: 'wrap',
  },
  chip: {
    margin: 2,
  },
  /* docName: {
        overflow: 'hidden';
    'font-size': '1rem';
    'line-height': '24px';
    'white-space': 'nowrap';
    'text-overflow': 'ellipsis';
    }*/
}));

const ITEM_HEIGHT = 48;
const ITEM_PADDING_TOP = 8;
const MenuProps = {
  PaperProps: {
    style: {
      maxHeight: ITEM_HEIGHT * 4.5 + ITEM_PADDING_TOP,
      width: 250,
    },
  },
};

var Config = require('../../config');

const procedureFormData = [
  'Hysterectomy',
  'Typhoid Medical Management',
  'Dengue Medical Management',
  'COVID Suspect or confirmed',
  'PTCA',
  'CABG',
  'Cataract',
  'CAG',
  'Septoplasty',
  'Appendectomy',
  'Appendicitis- Medical management',
  'Laparoscopic Cholecystectomy',
  'Total knee replacement',
  'DJ stent removal',
  'URSL + DJ Stenting',
  //   "URSL- Medical Management",
  'Normal Delivery',
  'Caesarean Delivery',
  'Angioplasty',
  'PCNL + DJ Stenting',
  'Medical Management',
  'Orchidectomy',
  //   "Acute gastroenteritis",
  //   "D&C with Polypectomy",
  'Sigmoidoscopy',
];

export default function CreateClaim({ setClaim, setLoader, setError }) {
  const classes = useStyles();
  const history = useHistory();
  const apiFetch = useApiFetch();
  const auth = React.useContext(AuthContext);

  const cacheDispatch = useContext(CacheDispatchContext);
  const cacheState = useContext(CacheStateContext);

  const [procedureList, setProcedureList] = useState([]);
  const [hospitalCode, setHospitalCode] = useState('');
  const [selectedData, setSelectedData] = useState([]);
  // const [procedureList, setProcedureList] = useState([{"name": "A"}, {"name": "B"}, {"name": "C"}, {"name": "D"}, {"name": "E"}, {"name": "F"} ]);
  const [disableSubmit, setDisableSubmit] = useState(true);
  const [docObjects, setDocObjects] = useState([]); // docs - to show image thumbnail
  const [demoUser, setDemoUser] = React.useState(false);
  const [deleteAfterVerification, setDeleteAfterVerification] =
    React.useState(false);
  const [caseType, setCaseType] = React.useState('');
  const [formData, setFormData] = useState({
    patientName: '',
    referenceClaimId: '',
    procedures: [],
    documents: [],
  });

  const caseTypeData = [
    { id: 'PRE_AUTH', displayText: 'Pre Authorization' },
    { id: 'SETTLEMENT', displayText: 'Settlement' },
  ];

  useEffect(()=>{
    const role = JSON.parse(localStorage.getItem('role'))
    if(role !== 'super_user'){
      const basePath = process.env.REACT_APP_BASE_URL;
      const redirectPath = '/apps/cev-ui/v0.3.0/claims';
      window.location.href = `${basePath}${redirectPath}`
    }
  },[])

  useEffect(() => {
    const userType = auth.state.organization
      .toLowerCase()
      .includes('vitrayademo');

    setDemoUser(userType);

    // form validation
    if (
      formData &&
      formData.documents &&
      formData.documents.length &&
      formData.referenceClaimId &&
      formData.referenceClaimId.length &&
      selectedData.procedures &&
      selectedData.procedures.length > 0
    ) {
      if (demoUser === true) {
        setDisableSubmit(false);
      } else if (formData.patientName.length > 0) {
        setDisableSubmit(false);
      } else {
        setDisableSubmit(true);
      }
    }
  }, [formData, docObjects, selectedData]);

  useEffect(() => {
    // get list of procedures
    const procedures = cacheState.procedures;
    if (procedures.length && procedures.length > 0) {
      setProcedureList(procedures);
      return;
    }
    apiFetch('/procedures?getall').then((data) => {
      // if (data && data.length)
      //     data.forEach(procedure => {
      //         procedure.displayName = `${procedure.code} - ${procedure.name}`
      //     });
      setProcedureList(data);
      cacheDispatch({ type: 'SET_PROCEDURES', payload: data });
    });
  }, []);

  const handleRemoveDocuments = (docs, index) => {
    const documentList = docObjects.filter(
      (item, docIndex) => docIndex !== index
    );

    setFormData({
      ...formData,
      documents: formData.documents.filter(
        (doc, docIndex) => docIndex !== index
      ),
    });
    
    setDocObjects(documentList);
   
  };

  function handleDocUpload(e) {
    const selectedDocs = Array.from(e.target.files);
    // console.log("SelectedDoc 1",selectedDocs)
    setFormData({
      ...formData,
      documents: formData.documents.concat(selectedDocs),
    });
   const docsUpload=[...docObjects]
    selectedDocs.some((file) => {   
     docsUpload.push(
         
        {
          url: URL.createObjectURL(file),
          type: file.type,
          name: file.name,
        }
      
      )
     
    });
    
    setDocObjects(docsUpload)
    
   
  }
  const handleItemsSelect = (items) => {
    setSelectedData({ ...selectedData, ...items });
  };

  function handleSubmit() {
    let form = new FormData();

    form.append('patientName', formData.patientName);
    form.append('referenceClaimId', formData.referenceClaimId);
    form.append('delete_after_adjudication', deleteAfterVerification);
    if (hospitalCode && hospitalCode.hospital_code) {
      form.append('hospitalCode', hospitalCode.hospital_code);
    }

    selectedData.procedures.forEach((procedure) =>
      form.append('procedureName', procedure.procedure_code)
    );
    if (caseType && caseType.id) {
      form.append('caseType', caseType.id);
    }

    formData.documents.forEach((document) =>
      form.append('documents', document)
    );

    form.append('adjudicate', true);
    //    console.log('form data', ...form);

    setLoader({ message: 'Evidence verification in progress' });
    apiFetch('/claims', form)
      .then((result) => {
        setLoader(null);
        //claimDispatch({ type: 'SET_CURRENT', payload: result});

        if (result.requestAdditoinalInput)
          history.push(`/questions/${result.id}`);
        else history.push(`/claims/${result.id}`);
      })
      .catch((error) => {
        setLoader(null);
        setError(error);
      });
  }

  function handleProcedureSelect(selectedList, selectedItem) {
    let selectedProcedures = formData.procedures;

    if (selectedProcedures.indexOf(selectedItem) === -1) {
      selectedProcedures.push(selectedItem);
    }

    setFormData({
      ...formData,
      procedures: selectedProcedures,
    });
  }

  function handleProcedureRemove(removedList, removedItem) {
    let selectedProcedures = formData.procedures;

    const index = selectedProcedures.indexOf(removedItem);
    if (index > -1) {
      selectedProcedures.splice(index, 1);
    }

    setFormData({
      ...formData,
      procedures: selectedProcedures,
    });
  }

  return (
    <Grid container spacing={2}>
      <Grid item xs={12} container justify='flex-end' alignItems='flex-end'>
        <NavigateToListClaims />
      </Grid>
      <Grid item xs>
        <Paper className={classes.paper}>
          <form className={classes.form}>
            <Typography variant='h6' color='primary' gutterBottom>
              Enter Claim Information
            </Typography>

            <Grid container spacing={4} justify='flex-start'>
              <Grid item xs={3}>
                <FormControl variant='outlined' fullWidth>
                  <TextField
                    required
                    label='Patient Name'
                    type='text'
                    // variant='outlined'
                    onChange={(e) =>
                      setFormData({ ...formData, patientName: e.target.value })
                    }
                  />
                </FormControl>
              </Grid>
              <Grid item xs={3}>
                <FormControl variant='outlined' fullWidth>
                  <TextField
                    required
                    label='Case No.'
                    type='text'
                    // variant='outlined'
                    onChange={(e) =>
                      setFormData({
                        ...formData,
                        referenceClaimId: e.target.value,
                      })
                    }
                  />
                </FormControl>
              </Grid>
              <Grid
                container
                spacing={4}
                justify='flex-start'
                style={{ margin: 3 }}
              >
                <Grid item xs={4}>
                  <FormControl fullWidth>
                    <FormMultiSelect
                      id='procedures'
                      handleSelect={handleItemsSelect}
                      displayValue={{
                        option1: 'procedure_code',
                        option2: 'name',
                      }}
                      placeholder='Choose Procedures'
                      selectionLimit={10}
                      module={'procedures'}
                      uniqueParam={demoUser === true ? 'COVID' : ''}
                      selectedData={setSelectedData}
                      returnValue={'ALL'}
                    />
                  </FormControl>
                </Grid>
                <Grid item xs={4}>
                  <FormAutocomplete
                    id='caseType'
                    module='claims'
                    placeholder='Choose case type'
                    setSelectedData={setCaseType}
                    optionList={caseTypeData}
                    displayValue={'displayText'}
                    disabled={false}
                    selectedValue={caseType}
                    manualOption={true}
                  />
                </Grid>
              </Grid>
              <Grid item xs={6}>
                <Typography variant='caption' style={{ opacity: '0.7' }}>
                  Choose Hospitals
                </Typography>
                <FormAutocomplete
                  id='hospital_code'
                  module='hospitals'
                  placeholder='Choose Hospitals'
                  setSelectedData={setHospitalCode}
                  displayValue={{ option1: 'hospital_code', option2: 'name' }}
                  disabled={false}
                  selectedValue={
                    hospitalCode && hospitalCode.length > 0 ? hospitalCode : {}
                  }
                />
              </Grid>

              <Grid item xs={12}>
                <Typography variant='caption' style={{ opacity: '0.7' }}>
                  Upload documents *
                </Typography>

                

                <UploadDocs
                  docs={docObjects}
                  onUpload={handleDocUpload}
                  handleRemoveDocuments={handleRemoveDocuments}
                />
               
              </Grid>
              <Grid item xs={12}>
                <Checkbox
                  checked={deleteAfterVerification}
                  onChange={() => {
                    setDeleteAfterVerification(!deleteAfterVerification);
                  }}
                  color='primary'
                />
                <Typography
                  variant='subtitle2'
                  display='inline'
                  style={{ opacity: '0.7' }}
                >
                  Delete documents after verification
                </Typography>
              </Grid>

              <Grid item xs={12}>
                {/* docs.length > 0 && <label className={classes.margin}>*/}
                <Button
                  variant='contained'
                  size='large'
                  color='primary'
                  onClick={handleSubmit}
                  disabled={disableSubmit}
                >
                  Submit
                </Button>
                {/*</label> */}
              </Grid>
            </Grid>
          </form>
        </Paper>
      </Grid>
    </Grid>
  );
}

function UploadDocs(props) {
  const { docs, onUpload } = props;
  const classes = useStyles();

  return (
    <Grid container spacing={2}>
      <Grid item xs={12}>
        <label htmlFor='upload-document'>
          <Button
            aria-label='Upload'
            variant='contained'
            color='default'
            component='span'
            startIcon={<CloudUploadIcon />}
          >
            Upload Documents
          </Button>
        </label>
        <input
          type='file'
          accept='image/png,image/jpeg,application/pdf'
          classes={classes.fileInput}
          multiple
          hidden
          data-testid='uploadDoc'
          id='upload-document'
          onChange={onUpload}
        />
      </Grid>

      <Grid item xs={12}>
        {docs.length > 0 && (
          <Typography variant='subtitle1' gutterBottom>
            Uploaded Evidence Documents ({docs.length})
          </Typography>
        )}

        <Divider light />

        <Grid container className={classes.root}>
          
          {  
          docs.map((doc, index) => (
           
            <Fragment>
              
              <Grid
                item
                xs={2}
                key={`dockey_${index}`}
                //key={index}
                style={{ padding: 10, position: 'relative' }}
              >
                <Grid
                  item
                  xs={12}
                  style={{
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'flex-end',
                    position: 'absolute',
                    width: '100%',
                    marginLeft: '-18px',
                  }}
                >
                  <IconButton
                    size='small'
                    onClick={() => props.handleRemoveDocuments(doc, index)}
                  >
                    <CloseIcon color='disabled' fontSize='small' />
                  </IconButton>
                </Grid>
                <Grid item>
                  <UploadDocThumbnails key={index} doc={doc} />
                </Grid>
              </Grid>
            </Fragment>
          ))}
        </Grid>
      </Grid>
    </Grid>
  );
}

function UploadDocThumbnails({ doc }) {
  const classes = useStyles();

  return (
    <Card className={classes.uploadDocCard}>
      <CardMedia className={classes.uploadDocMedia}>
        {/*<DocPreview doc={doc} />*/}
        {/^image/.test(doc.type) ? (
          <img id='target' alt='ia' src={doc.url} height='100' />
        ) : (
          <img
            id='target'
            alt='ia'
            src='https://upload.wikimedia.org/wikipedia/commons/4/42/Pdf-2127829.png'
            height='100'
          />
        )}
      </CardMedia>
      <SmallLightTooltip
        title={doc && doc.name ? doc.name : ''}
        placement='bottom'
      >
        <CardContent>{`${
          doc && doc.name && doc.name.length > 10
            ? doc.name.slice(0, 10)
            : doc.name
        }...`}</CardContent>
      </SmallLightTooltip>
    </Card>
  );
}
