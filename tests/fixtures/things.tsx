// What the examples on the pages use without explaining it: icons, data and functions
const Icon = () => <svg viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth={1.5} aria-hidden><circle cx={8} cy={8} r={5} /></svg>;
export const BinIcon = Icon, BoardIcon = Icon, CalendarIcon = Icon, ClientsIcon = Icon, CopyIcon = Icon, FeedbackIcon = Icon, ListIcon = Icon, ProjectsIcon = Icon, RenameIcon = Icon;

export const photo: string | undefined = undefined, file = { name: "Logo" };
export const people = [{ id: 1, name: "Mia Torres", photo }, { id: 2, name: "Jon Tully", photo }];
export const clients = [{ id: "a", name: "Alder Street Bakery" }, { id: "b", name: "Bright Dental" }, { id: "c", name: "Café Lune" }];
export const files = [
  { id: "1", name: "Logo", status: "In review", variant: "warning" as const, comments: 3 },
  { id: "2", name: "Brand", status: "Approved", variant: "success" as const, comments: 1 },
];

export const Comments = ({ file }: { file: string }) => <p>Comments on {file}</p>;
export const FileList = ({ files }: { files: { id: string }[] }) => <p>{files.length} files</p>;
export const Files = () => <p>The files</p>, Feedback = () => <p>The feedback</p>;

const nothing = () => {}, soon = () => new Promise<void>(done => setTimeout(done, 50));
export const changeView = nothing, duplicate = nothing, remove = nothing, rename = nothing, restore = nothing, save = nothing, saveQuality = nothing;
export const saveComments = soon, saveDownloads = soon, sendFeedback = soon, upload = async (one: typeof file) => { await soon(); return one; };
