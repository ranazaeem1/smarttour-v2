import { supabase } from './lib/supabase';
async function run() {
  const { data, error } = await supabase.from('tours').select('id, title');
  console.log('Tours:', data);
  if (data && data.length > 0) {
    const idToDelete = (data[0] as any).id;
    const { error: delError } = await supabase.from('tours').delete().eq('id', idToDelete);
    console.log('Delete error:', delError);
  }
}
run();
