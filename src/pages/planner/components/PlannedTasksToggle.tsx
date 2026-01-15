import React from 'react';
import { useTranslation } from "react-i18next";

import { PlannedTasksToggleProps } from '../models/PlannerModel';
import { langDefaultValues } from '../constants/PlannerConstants';

const PlannedTasksToggle: React.FC<PlannedTasksToggleProps> = ({
    showPlannedOnly,
    onToggleFilter,
    className,
}) => {

    const toggleClass = showPlannedOnly ? 'on' : 'off';
    const { t } = useTranslation(["planner", "common"]);

    const handleToggle = () => {
        onToggleFilter(!showPlannedOnly);
    };


    return (
        <div className={`planned-tasks-toggle-wrapper ${className || ''}`}>
            <span className="planned-tasks-toggle-label">
                {t("plannedTasks", { ns: "planner", defaultValue: langDefaultValues.PLANNED_TASKS })}
            </span>
            <button
                type="button"
                className={`planned-tasks-toggle-button ${toggleClass}`}
                role="switch"
                aria-checked={showPlannedOnly}
                onClick={handleToggle}
            >
                <span className="planned-tasks-toggle-knob" />
            </button>
        </div>
    );
};

export default PlannedTasksToggle;