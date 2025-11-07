import { PickerConfig } from 'emoji-picker-react/dist/config/config';
import dynamic from 'next/dynamic';

const Picker = dynamic(() => import('emoji-picker-react'), { ssr: false });

interface IProps extends PickerConfig {
  handleEmojiClick: Function;
}

export default function Emotions({
  handleEmojiClick
}: IProps) {
  const onEmojiClickHandler = (emoji) => {
    handleEmojiClick(emoji);
  };

  return (
    <Picker
      onEmojiClick={onEmojiClickHandler}
      emojiVersion="1.0"
    />
  );
}
