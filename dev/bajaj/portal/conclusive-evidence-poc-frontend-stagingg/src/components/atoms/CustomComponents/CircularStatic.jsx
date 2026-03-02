import * as React from 'react';
import CircularProgress from '@mui/material/CircularProgress';
import Typography from '@mui/material/Typography';
import Box from '@mui/material/Box';

function CircularProgressWithLabel(props) {
  return (
   
      
      <Box
        sx={{
          top: 0,
          left: 0,
          bottom: 0,
          right: 0,
           position: 'absolute',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
        }}
      >
        <CircularProgress disableShrink {...props} />
        <Typography variant="caption" component="div" color="text.secondary" style={{marginLeft:20}}>
          {props.value}
        </Typography>
      </Box>
   
  );
}


export default function CircularStatic() {
  

  return <CircularProgressWithLabel value={'Loading vNeuron ........'} />;
}