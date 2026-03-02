import React from "react";
import { useHistory } from 'react-router-dom';

import Button from '@material-ui/core/Button';
import FormControlLabel from '@material-ui/core/FormControlLabel';
import Checkbox from '@material-ui/core/Checkbox';
import {withStyles} from '@material-ui/core/styles';
import {Grid, Table, TableBody, TableRow} from "@material-ui/core";
import MuiTableCell from "@material-ui/core/TableCell";
import FormControl from "@material-ui/core/FormControl";
import TextField from "@material-ui/core/TextField";
import Radio from "@material-ui/core/Radio";
import FormLabel from "@material-ui/core/FormLabel";
import RadioGroup from "@material-ui/core/RadioGroup";

import useApiFetch from '../../hooks/useApiFetch';
import { CacheStateContext } from "../../context/cache-context";

const TableCell = withStyles({
    root: {
        borderBottom: "none"
    }
})(MuiTableCell);

const evidenceList = [
    [
        "Cystic anechoic spaces",
        "Heterogeneous echo texture",
        "Anechoic myometrial cysts",
    ],
    [
        "Venetian Blind pattern",
        "Subendometrial linear striations",
        "subendometrial nodules",
    ],
    [
        "lakes in the myometrium",
        "subendometrial cysts",
        "complex without atypia",
    ],
    [
        "complex with atypia",
        "simple with atypia",
        "simple without atypia",
    ],
    [
        "no atypia",
        "Uterus calcification",
        "Uterus necrosis",
    ],
    [
        "Uterus degeneration",
        "hyperechoic lesion",
        "hetergenous mass",
    ],
    [
        "Isoechoic",
        "Concentric, solid, hypoechoic mass",
        "hypoechoic lesion",
    ],
    [
        "intramural fibroid",
        "subserosal fibroid",
        "submucosal fibroid",
    ],
    [
        "multiple fibroids",
        "multiple fibroid ",
        "Anteverted- retroflexed uterus",
    ],
    [
        "Nodules",
        "chocolate cyst",
        "Endometrioma",
    ],
    [
        "Little or no blood flow",
        "Solid, hypoechoic irregular masses",
        "question mark sign",
    ],
    [
        "Uniocular cystic lesions in ovaries",
        "Kissing ovaries",
        "hydrosalpinx",
    ]
]

const chemoEvidenceList = [
    "ovary removed",
    "fallopian tube removed",
    "lymph node(s) removed",
    "chemotherapy",
    "radiotherapy",
    "Targeted therapy",
    "Immunotherapy"
];

var Config = require('../../config');

export default function Questions({ setLoader }) {
    const history = useHistory();
    const apiFetch = useApiFetch();
    
    const claim = React.useContext(CacheStateContext).current;

    let startState = {}
    claim.isNonChemo = claim.diagnoses[0] && !claim.diagnoses[0].cancer;
    if (claim.isNonChemo) {
        evidenceList.forEach(row => {
            row.forEach(element => {
                startState[element] = false
            });
        });

        startState["fibroidSize"] = null;
        startState["fibroidSizeUnit"] = null;
        startState["uterusSize"] = null;
        startState["transitionZone"] = null;
    } else {
        chemoEvidenceList.forEach(row => {
            startState[row] = false
        });
    }

    const [state, setState] = React.useState(startState);

    const handleChange = (event) => {
        setState({...state, [event.target.name]: event.target.checked});
    };

    const handleInputChange = (event) => {
        setState({...state, [event.target.name]: event.target.value});
    };

    const handleSubmit = () => {
        let findings = []
        let data = {};
        Object.keys(state).forEach((key) => {
            if (key === "fibroidSize" || key === "fibroidSizeUnit" || key === "uterusSize" || key === "transitionZone") {
                data[key] = state[key];
            } else if (state[key]) {
                findings.push(key);
            }
        });

        data["findings"] = findings;
        // console.log("Adjudicate claim request")
        // console.log(data)

        setLoader({ message: 'Evidence verification in progress' });

        apiFetch(`claims/${claim.id}/adjudicate`, data, 'JSON')
            .then(data => {
                setLoader(null);
                history.push("/view-claim");
            });

        /*fetch(Config.serverUrl + "/claims/" + claim.id + "/adjudicate", {
            method: 'POST',
            body: JSON.stringify(data),
            headers: {
                'Accept': 'application/json',
                'Content-Type': 'application/json',
            },
        })
            .then(response => response.json())
            .then(data => {
                setLoader(null);
                history.push(`/claims/${claim.id}`);
            })
            .catch(error => {
                console.error(error)
            });*/
    }

    if (claim.isNonChemo) {
        return (
            <div>
                <h3>Confirm Findings</h3>
                <div style={{width: "35%", display: "inline-block", verticalAlign: "top"}}>
                    <Table>
                        <TableBody>
                            <TableRow>
                                <TableCell>
                                    <FormControl component="fieldset">
                                        <div>
                                            <span style={{display: "inline-block", width: "auto", paddingRight: "10px", verticalAlign: "bottom"}}>
                                                <FormLabel component="legend" style={{color: "#000000"}}>Fibroid size </FormLabel>
                                            </span>
                                            <span style={{display: "inline-block", width: "auto", paddingRight: "10px"}}>
                                                <TextField id="fibroidSize" name="fibroidSize" onChange={handleInputChange} label="Fibroid size" variant="outlined"/>
                                            </span>
                                            <span style={{display: "inline-block", width: "auto", verticalAlign: "bottom"}}>
                                                <RadioGroup row
                                                    aria-label="fibroidSizeUnit"
                                                    name="fibroidSizeUnit"
                                                    style={{width: "100%"}}
                                                >
                                                    <FormControlLabel value="mm" onChange={handleInputChange} control={<Radio color="primary"/>} label="mm"/>
                                                    <FormControlLabel value="cm" onChange={handleInputChange} control={<Radio color="primary"/>} label="cm"/>
                                                </RadioGroup>
                                            </span>
                                        </div>
                                    </FormControl>
                                </TableCell>
                            </TableRow>
                            <TableRow>
                                <TableCell>
                                    <FormControl component="fieldset">
                                        <div>
                                            <span style={{display: "inline-block", width: "auto", paddingRight: "10px", verticalAlign: "bottom"}}>
                                                <FormLabel component="legend" style={{color: "#000000"}}>Uterus size </FormLabel>
                                            </span>
                                            <span style={{display: "inline-block", width: "auto", paddingRight: "10px"}}>
                                                <TextField id="uterusSize" name="uterusSize" onChange={handleInputChange} label="Uterus size" variant="outlined"/>
                                            </span>
                                            <span style={{display: "inline-block", width: "auto", verticalAlign: "bottom"}}>
                                                <FormLabel component="legend" style={{color: "#000000"}}>weeks</FormLabel>
                                            </span>
                                        </div>
                                    </FormControl>
                                </TableCell>
                            </TableRow>
                            <TableRow>
                                <TableCell>
                                    <FormControl component="fieldset">
                                        <div>
                                            <span style={{display: "inline-block", width: "auto", paddingRight: "10px", verticalAlign: "bottom"}}>
                                                <FormLabel component="legend" style={{color: "#000000"}}>Transition zone</FormLabel>
                                            </span>
                                            <span style={{display: "inline-block", width: "auto", paddingRight: "10px"}}>
                                                <TextField id="transitionZone" name="transitionZone" onChange={handleInputChange} label="Transition zone" variant="outlined"/>
                                            </span>
                                            <span style={{display: "inline-block", width: "auto", verticalAlign: "bottom"}}>
                                                <FormLabel component="legend" style={{color: "#000000"}}>mm</FormLabel>
                                            </span>
                                        </div>
                                    </FormControl>
                                </TableCell>
                            </TableRow>
                        </TableBody>
                    </Table>
                </div>
                <div style={{width: "65%", display: "inline-block"}}>
                    <Table size="small" aria-label="simple table">
                        <TableBody>
                            {evidenceList.map(erow => (
                                <TableRow>
                                    {erow.map(e => {
                                        return <TableCell>
                                            <FormControlLabel
                                                key={e}
                                                control={
                                                    <Checkbox
                                                        checked={state[e]}
                                                        onChange={handleChange}
                                                        name={e}
                                                        color="primary"
                                                    />
                                                }
                                                label={e}
                                            />
                                        </TableCell>
                                    })}
                                </TableRow>
                            ))}
                        </TableBody>
                    </Table>
                </div>

                <Grid container justify="center">
                    <Button variant='contained' size="large" color='primary' onClick={handleSubmit}>
                        Submit
                    </Button>
                </Grid>
            </div>

        );
    } else {
        return (
            <div>
                <h3>Confirm Findings</h3>
                <Table size="small" aria-label="simple table">
                    <TableBody>
                        {chemoEvidenceList.map(erow => (
                            <TableRow>
                                <TableCell>
                                    <FormControlLabel
                                        key={erow}
                                        control={
                                            <Checkbox
                                                checked={state[erow]}
                                                onChange={handleChange}
                                                name={erow}
                                                color="primary"
                                            />
                                        }
                                        label={erow}
                                    />
                                </TableCell>
                            </TableRow>
                        ))}
                    </TableBody>
                </Table>
                <Grid container justify="center">
                    <Button variant='contained' size="large" color='primary' onClick={handleSubmit}>
                        Submit
                    </Button>
                </Grid>
            </div>

        );
    }

} 
