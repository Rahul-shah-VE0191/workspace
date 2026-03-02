import React, { useState, useEffect, useRef } from "react";
import { useHistory } from 'react-router-dom'


/* 
 * Usage:
 * To start loader,
        setLoader({
            message: <string> (required)
            timer: <boolen> (optional)
        })
 * To stop Loader:
        setLoader(null)
 */
export default function useLoader () {
    const timerRef = useRef();

    const [loader, setLoader] = useState({});
    useEffect(() => {
        if (!loader) {
            stopLoader();
            return;
        }

        if (loader.timer) {
            timerRef.current = setTimeout(() => {
                stopLoader();
            }, 1000);

            return () => clearTimeout(timerRef.current);
        }
    }, [loader]);

    function stopLoader() {
        setLoader({
            message: null,
            timer: false
        });
    }
    
    return [loader, setLoader];
}


 /* 
 * Usage:
 * Multiple messages
        setLoader([
            {
                message: 'Loader Message 2',
                timer: true
            },
            {
                message: 'Loader Message 3',
                timer: true,
                nextState: {
                        pathname: '/questions',
                        
                }
            },
        ]);

 * Or Single Message
        setLoader([
            {
                message: 'Loader Message 2',
                timer: false
            },
        ]);
 *
 *
*/
export  function useLoaderMessage() {

    const history = useHistory();
    
    const [loader, setLoader] = useState([]); // list of messages
    useEffect( // set message index to zero.
        () => {
            if (!loader || !loader.length) {
                setMessageText(null); // stops loader.
            }
            else if (!messageIndex) {
                setMessageIndex(0); // start loader
            }
        },
        [loader]
    );

    const timerRef = useRef();
    const [messageIndex, setMessageIndex] = useState(null); // current message index
    useEffect( // sets current message text and timer flag
        () => {
            if (messageIndex == null) return;

            let currentMessage = loader[messageIndex];
            setMessageText(currentMessage.message); // displays loader.

            if (currentMessage.timer) {
                timerRef.current = setTimeout(() => {
        
                    if (currentMessage.nextState) { // navigate to next state
                        setMessageText(null);
                        history.push(currentMessage.nextState);
                        return;
                    } 
                    
                    if (messageIndex < loader.length - 1) { // display next message
                        setMessageIndex(messageIndex => messageIndex + 1);
                    }

                    setMessageText(null); // stops loader.
                }, 1000);

                return () => {
                    clearTimeout(timerRef.current);
                };
            }
        },
        [messageIndex]
    );

    const [messageText, setMessageText] = useState(null); // loader message text

    return [messageText, setLoader];
}