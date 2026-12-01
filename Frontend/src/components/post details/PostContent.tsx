interface PostContentProps {
  title: string;
  content: string;
  tag?: string;
}

function PostContent({ title, content, tag }: PostContentProps) {
  return (
    <div className="mt-7 border-t border-border pt-6">
      {tag && (
        <span className="inline-flex items-center rounded-full border border-primary/20 bg-primary/10 px-3 py-1.5 text-xs font-semibold text-primary">
          {tag}
        </span>
      )}

      <h1 className="mt-5 text-2xl font-extrabold leading-tight tracking-tight text-text sm:text-3xl lg:text-4xl">
        {title}
      </h1>

      <div className="mt-6">
        <p className="whitespace-pre-wrap break-words text-[15px] leading-8 text-text/80 sm:text-base">
          {content}
        </p>
      </div>
    </div>
  );
}

export default PostContent;