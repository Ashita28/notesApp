import React from 'react'
import { noNote, lockImg } from '../assets';
import styles from './styles/nonote.module.css'

const NoNote = () => {
  return (
    <main className={styles.noNote}>
      <img src={noNote} alt="no note" className={styles.heroImg}/>
                  <div className={styles.noNotesText}>
                    <header>
                      <h1>Pocket Notes</h1>
                      <p>Send and receive messages without keeping 
                      your phone online. Use Pocket Notes on up to 4 
                      linked devices and 1 mobile phone</p>
                    </header>
                  </div>
            <footer className={styles.footerContainer}>
              <img src={lockImg} alt='footer'/>
              <p>end-to-end encrypted</p>
            </footer>
    </main>
  )
}

export default NoNote
