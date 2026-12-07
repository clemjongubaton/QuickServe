import { getStoreNameSegments } from "../data/storeNameStyles";

export default function StyledStoreName({ name, styles }) {
  return getStoreNameSegments(name, styles).map((segment, index) => (
    <span key={index} style={{ fontWeight: segment.bold ? 700 : 400, fontStyle: segment.italic ? "italic" : "normal" }}>
      {segment.text}
    </span>
  ));
}
