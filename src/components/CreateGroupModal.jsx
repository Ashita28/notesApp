import React, { useMemo, useState } from "react";
import styles from "./styles/modal.module.css";
import { useNotes, useNotesDispatch, formatName } from "../context/NotesContext";

const PALETTE = ["#B38BFA", "#FF79F2", "#43E6FC", "#F19576", "#0047FF", "#6691FF"];

const CreateGroupModal = () => {
  const dispatch = useNotesDispatch();
  const { groups } = useNotes();

  const [name, setName] = useState("");
  const [color, setColor] = useState(null);
  const [errors, setErrors] = useState({ name: "", color: "" });

  const isDuplicate = useMemo(() => {
    const n = name.replace(/\s+/g, " ").trim();
    if (!n) return false;
    return groups.some(g => formatName(g.name) === formatName(n));
  }, [name, groups]);

  const validate = () => {
    const next = { name: "", color: "" };

    const trimmed = name.replace(/\s+/g, " ").trim();
    if (!trimmed) next.name = "Please enter a group name.";
    else if (isDuplicate) next.name = "This group name already exists.";

    if (!color) next.color = "Please select a group color.";

    setErrors(next);
    return !next.name && !next.color;
  };

  const onCreate = (e) => {
    e.preventDefault();
    if (!validate()) return;

    dispatch({ type: "CREATE_GROUP", payload: { name: name.trim(), color } });
  };

  const close = () => dispatch({ type: "CLOSE_GROUP_FORM" });

  const isDisabled = !name.trim() || !color || isDuplicate;

  return (
    <div className={styles.overlay} onClick={close}>
      <div className={styles.card} onClick={(e) => e.stopPropagation()}>
        <h3 className={styles.title}>Create New group</h3>

        <form onSubmit={onCreate} className={styles.groupForm} noValidate>
          
          <div className={styles.groupName}>
            <label className={styles.label} htmlFor="group-name">Group Name</label>
            <div className={styles.dataContainer}>
              <input
                id="group-name"
                className={`${styles.input} ${errors.name || isDuplicate ? styles.invalid : ""}`}
                type="text"
                value={name}
                onChange={(e) => {
                  setName(e.target.value);
                  if (errors.name) setErrors(prev => ({ ...prev, name: "" }));
                }}
                placeholder="Enter group name"
                aria-invalid={!!errors.name || isDuplicate}
                aria-describedby={errors.name || isDuplicate ? "group-name-error" : undefined}
                required
              />
              {(errors.name || isDuplicate) ? (
                <p id="group-name-error" className={styles.error} aria-live="polite">
                  {errors.name || "This group name already exists."}
                </p>
              ) : null}
            </div>
          </div>

          <div className={styles.groupClr}>
            <span className={styles.label} id="colour-label">Choose colour</span>
            <div className={styles.dataContainer}>
              <div
                className={styles.swatchField}
                role="radiogroup"
                aria-labelledby="colour-label"
                aria-invalid={!!errors.color}
                aria-describedby={errors.color ? "group-color-error" : undefined}
              >
                <div className={styles.swatches}>
                  {PALETTE.map((hex) => {
                    const selected = color === hex;
                    return (
                      <button
                        key={hex}
                        type="button"
                        role="radio"
                        aria-checked={selected}
                        aria-label={`Select ${hex}`}
                        className={`${styles.swatch} ${selected ? styles.selected : ""}`}
                        style={{ background: hex }}
                        onClick={() => {
                          setColor(hex);
                          if (errors.color) setErrors(prev => ({ ...prev, color: "" }));
                        }}
                      />
                    );
                  })}
                </div>
              </div>
              {errors.color ? (
                <p id="group-color-error" className={styles.error} aria-live="polite">
                  {errors.color}
                </p>
              ) : null}
            </div>
          </div>

          <div className={styles.actions}>
            <button type="submit" className={styles.createGroupBtn} disabled={isDisabled}>
              Create
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}

export default CreateGroupModal;
