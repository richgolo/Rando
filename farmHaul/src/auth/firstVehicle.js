import { supabase } from '../lib/supabase'

const started = new Set()

// The transporter sign-up form keeps the vehicle on the account as "first_vehicle"
// (there is no session yet if the email must be confirmed first). Save it as a real
// vehicle once, then clear it from the account.
export async function addFirstVehicle(user) {
  const v = user?.user_metadata?.first_vehicle
  if (!v || started.has(user.id)) return
  started.add(user.id)

  const { count, error } = await supabase
    .from('vehicles')
    .select('id', { count: 'exact', head: true })
    .eq('transporter_id', user.id)
  if (error) return started.delete(user.id) // try again next time

  if (count === 0) {
    const { error: insertError } = await supabase.from('vehicles').insert({
      vehicle_type: v.vehicle_type,
      plate_or_label: v.plate_or_label,
      capacity_amount: Number(v.capacity_amount),
      capacity_unit: v.capacity_unit,
    })
    if (insertError) {
      // Leave it on the account so the next sign-in tries again.
      // Meanwhile the driver can still add it on My Vehicles.
      console.error('Could not save the sign-up vehicle:', insertError.message)
      return
    }
  }
  await supabase.auth.updateUser({ data: { first_vehicle: null } })
}
