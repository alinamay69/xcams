import { CopyOutlined } from '@ant-design/icons';
import { message } from 'antd';

interface IProps {
  username: string;
}

function TelegramLink({
  username
}: IProps) {
  const copy = () => {
    navigator.clipboard.writeText(`https://t.me/${username}`);
    message.success('Copied!');
  };
  return (
    <>
      <a href={`https://t.me/${username}`} target="_blank" rel="noreferrer">
        https://t.me/
        {username}
      </a>
      <span style={{ margin: '5px', cursor: 'pointer' }} onClick={() => copy()} aria-hidden><CopyOutlined /></span>
    </>

  );
}

export default TelegramLink;
