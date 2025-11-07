interface IProps {
  username: string;
}

function TelegramQR({
  username
}: IProps) {
  return (
    // eslint-disable-next-line jsx-a11y/alt-text
    // <img src={`http://chart.apis.google.com/chart?cht=qr&chs=300x300&chl=https://t.me/${username}`} className="qr-code img-thumbnail img-responsive" />
    <img src={`https://quickchart.io/qr?text=https://t.me/${username}`} alt="" />
  );
}

export default TelegramQR;
