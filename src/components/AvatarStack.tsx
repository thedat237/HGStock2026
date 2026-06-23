export const AvatarStack = ({ images }: { images: string[] }) => {
  return (
    <div className="flex -space-x-3 overflow-hidden">
      {images.slice(0, 4).map((src, i) => (
        <img
          key={i}
          className="inline-block h-12 w-12 rounded-xl ring-2 ring-dark-bg object-cover"
          src={src}
          alt={`Resource ${i}`}
          referrerPolicy="no-referrer"
        />
      ))}
      {images.length > 4 && (
        <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-border text-xs font-medium ring-2 ring-dark-bg">
          +{images.length - 4}
        </div>
      )}
    </div>
  );
};
