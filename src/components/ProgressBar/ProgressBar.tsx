import "./Progress.scss";

const Progress = ({ value }: any) => {
  const formattedValue = value?.toFixed(2);

  return (
    <div className="progress-container">
      <div className="progress-bar" style={{ width: `${value}%` }} />
      <div className="progress-text">{formattedValue}%</div>
    </div>
  );
};

const ProgressBar = ({ value }: any) => {
  return (
    <div className="container">
      <div className="group">
        <Progress value={value} />
      </div>
    </div>
  );
};

export default ProgressBar;
