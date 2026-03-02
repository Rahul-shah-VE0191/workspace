import React from "react";

import { makeStyles } from '@material-ui/core/styles';
import CircularProgress from '@material-ui/core/CircularProgress';
import Typography from '@material-ui/core/Typography'; 
import Backdrop from '@material-ui/core/Backdrop';

const useStyles = makeStyles((theme) => ({
    backdrop: {
        zIndex: theme.zIndex.drawer + 1,
        color: '#fff',
    },
}));

/*const messages = {
    DOC_VERIFICATION: 'Document verification in progress',
    HYSTERECTOMY_VERIFIED: 'Treatment "Hysterectomy" verified',
    EVIDENCE_VERIFICATION: 'Evidence verification in progress',
    // evidenceNeededN: ' Evidence verified',
    evidenceNeededN: 'Evidence verification in progress',
    ICD_CODE_APPLICATION: 'ICD Code Application In Progress',
};*/

export default function LoaderWithMessage({ loader }) {
    const classes = useStyles();
    const message = loader && loader.message;

    if (!message) return null;

    return (
        <Backdrop className={classes.backdrop} open={message}>
            <CircularProgress color="inherit" />
            <Typography variant="h5">&nbsp; {message}</Typography>
        </Backdrop>
    );
}

export function ImageLoader () {
    return (
        <div>
            <img src="https://media.giphy.com/media/3oEjI6SIIHBdRxXI40/giphy.gif" width="100" height="100"/>
        </div>
    )
}

