import dynamic from 'next/dynamic';

const Picker = dynamic(() => import('emoji-picker-react'), { ssr: false });

interface IProps {
  onEmojiClick: Function;
}

export default function Emotions({
  onEmojiClick
}: IProps) {
  const onEmojiClickHandler = (emoji) => {
    onEmojiClick(emoji);
  };

  return (
    <Picker
      onEmojiClick={onEmojiClickHandler}
      emojiVersion="1.0"
    />
  );
}
